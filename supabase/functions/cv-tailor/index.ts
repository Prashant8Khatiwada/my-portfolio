// Tailors the CV and writes a cover letter for one job post, with Claude.
//
// Runs on Supabase Edge Functions so the Anthropic key never reaches the browser, and only
// answers signed-in admins (public.is_admin(), scripts/sql/phase12_admin_lockdown.sql).
//
// Deploy:  supabase secrets set ANTHROPIC_API_KEY=...
//          supabase functions deploy cv-tailor
//
// The reply is a stream of JSON lines: {"type":"progress",...} while Claude writes, then one
// {"type":"done",...} or {"type":"error",...}.

import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"];
const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
// Server-side fallbacks re-run a declined request on another model. Haiku has none.
const FALLBACK_MODELS = ["claude-opus-5-5", "claude-sonnet-5-5"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const str = { type: "string" };
const strList = { type: "array", items: str };
const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const CV_SCHEMA = obj({
  title: str,
  profile: str,
  experience: { type: "array", items: obj({ role: str, company: str, dates: str, bullets: strList }) },
  projects: { type: "array", items: obj({ title: str, bullets: strList, url: str, stack: str }) },
  skills: { type: "array", items: obj({ label: str, text: str }) },
});

const LETTER_SCHEMA = obj({
  subject: str,
  greeting: str,
  paragraphs: strList,
  closing: str,
});

const ANALYSIS_SCHEMA = obj({
  match_score: { type: "integer", description: "0-100: how well the real experience fits the post." },
  matched_keywords: strList,
  missing_keywords: { ...strList, description: "Requirements from the post the candidate's facts don't show." },
  changes: { ...strList, description: "Short notes on what was changed and why." },
});

function schemaFor(task: string) {
  const properties: Record<string, unknown> = { analysis: ANALYSIS_SCHEMA };
  if (task !== "letter") properties.cv = CV_SCHEMA;
  if (task !== "cv") properties.cover_letter = LETTER_SCHEMA;
  return obj(properties);
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  // Only the site's admins may spend API credits.
  const auth = req.headers.get("Authorization") ?? "";
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || !isAdmin) return json({ error: "Only admins can use this." }, 403);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "ANTHROPIC_API_KEY isn't set. Run: supabase secrets set ANTHROPIC_API_KEY=..." }, 500);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Body must be JSON." }, 400);
  }

  const { task = "both", job = {}, source = {}, settings = {}, systemPrompt, userPrompt } = body;
  if (!["cv", "letter", "both"].includes(task)) return json({ error: "task must be cv, letter or both." }, 400);
  if (!job.description || String(job.description).trim().length < 40) {
    return json({ error: "Paste the full job description (at least a few sentences)." }, 400);
  }
  if (typeof systemPrompt !== "string" || typeof userPrompt !== "string") {
    return json({ error: "systemPrompt and userPrompt are required." }, 400);
  }

  const model = MODELS.includes(settings.model) ? settings.model : MODELS[0];
  const effort = EFFORTS.includes(settings.effort) ? settings.effort : "high";
  const maxTokens = Math.min(64000, Math.max(4000, Number(settings.maxTokens) || 32000));

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        const request: any = {
          model,
          max_tokens: maxTokens,
          thinking: { type: "adaptive", display: "summarized" },
          output_config: { effort, format: { type: "json_schema", schema: schemaFor(task) } },
          system: systemPrompt,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: `<candidate_facts>\n${JSON.stringify(source, null, 2)}\n</candidate_facts>` },
                {
                  type: "text",
                  text: `<job_post>\nCompany: ${job.company || "(not given)"}\nRole: ${job.role || "(not given)"}\n\n${job.description}\n</job_post>`,
                },
                { type: "text", text: userPrompt },
              ],
            },
          ],
        };
        if (FALLBACK_MODELS.includes(model)) {
          request.betas = ["server-side-fallback-2026-07-01"];
          request.fallbacks = "default";
        }

        const run = client.beta.messages.stream(request);
        let chars = 0;
        let lastSent = 0;
        let thinking = false;
        for await (const event of run) {
          if (event.type === "content_block_start") {
            thinking = event.content_block.type === "thinking";
            send({ type: "progress", phase: thinking ? "thinking" : "writing", chars });
          } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            chars += event.delta.text.length;
            if (chars - lastSent > 400) {
              lastSent = chars;
              send({ type: "progress", phase: "writing", chars });
            }
          }
        }

        const message = await run.finalMessage();
        if (message.stop_reason === "refusal") {
          send({ type: "error", message: "Claude declined this request. Try rewording the job post or your instructions." });
        } else if (message.stop_reason === "max_tokens") {
          send({ type: "error", message: `The answer was cut off at ${maxTokens} tokens. Raise "Max output" in the AI settings and try again.` });
        } else {
          const text = message.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
          send({
            type: "done",
            result: JSON.parse(text),
            model: message.model,
            usage: { input: message.usage.input_tokens, output: message.usage.output_tokens },
          });
        }
      } catch (err) {
        const status = err instanceof Anthropic.APIError ? err.status : undefined;
        const message =
          err instanceof Anthropic.AuthenticationError ? "The Anthropic API key was rejected. Set a valid ANTHROPIC_API_KEY."
          : err instanceof Anthropic.RateLimitError ? "Rate limited by the Anthropic API. Wait a minute and try again."
          : err instanceof Anthropic.BadRequestError ? `The API rejected the request: ${err.message}`
          : err instanceof Anthropic.APIError ? `Anthropic API error ${status}: ${err.message}`
          : err instanceof SyntaxError ? "Claude's answer wasn't valid JSON. Try again."
          : `Something went wrong: ${(err as Error).message}`;
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: { ...CORS, "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache" } });
});
