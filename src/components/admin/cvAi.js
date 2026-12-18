// Settings, prompts and the request for AI tailoring (supabase/functions/cv-tailor).
import { supabase } from "../../lib/supabase";

export const MODELS = [
  { value: "claude-opus-5-5", label: "Opus 5.5", hint: "Best writing. Slowest and priciest." },
  { value: "claude-sonnet-5-5", label: "Sonnet 5.5", hint: "Fast and strong, about half the price." },
  { value: "claude-haiku-5-5", label: "Haiku 5.5", hint: "Fastest and cheapest. Plainer writing." },
];

export const EFFORTS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "xhigh", label: "Extra" },
  { value: "max", label: "Max" },
];

export const DEFAULT_SETTINGS = {
  model: "claude-opus-5-5",
  effort: "high",
  maxTokens: 32000,
  // CV
  cvTone: "Confident",
  rewrite: "balanced",
  pages: "one",
  bulletsPerRole: 4,
  maxProjects: 3,
  keepTitles: true,
  strict: true,
  spelling: "US",
  focus: "",
  // Cover letter
  letterTone: "Warm",
  letterWords: 300,
  hiringManager: "",
  motivation: "",
  callToAction: true,
  // Free text
  extra: "",
};

export const CV_TONES = ["Confident", "Concise", "Technical", "Formal"];
export const LETTER_TONES = ["Warm", "Direct", "Formal", "Enthusiastic"];
export const REWRITE_LEVELS = [
  { value: "light", label: "Light touch", hint: "Reorder and reword a little." },
  { value: "balanced", label: "Balanced", hint: "Rewrite bullets around the post." },
  { value: "bold", label: "Bold", hint: "Rebuild every line around the post's needs." },
];

export const DEFAULT_SYSTEM_PROMPT = `You are an expert technical recruiter and resume writer. You tailor a software engineer's CV and cover letter to one specific job post so they pass ATS keyword screens and persuade a human hiring manager.

Rules you never break:
- Use only facts found in <candidate_facts>. Never invent employers, job titles, dates, degrees, metrics, numbers, clients or technologies.
- You may rephrase, reorder, merge, shorten or drop facts, and you may describe the same work in the post's vocabulary when it is truthful.
- If the post asks for something the facts don't show, leave it out of the CV and list it under analysis.missing_keywords instead.
- Write plain, specific English. No clichés ("results-driven", "passionate", "synergy", "rockstar"), no first person in the CV, no emojis.
- Every CV bullet starts with a strong past-tense verb (present tense for a current role) and says what was built and why it mattered.`;

const REWRITE_TEXT = {
  light: "Keep the original wording where possible; reorder bullets so the most relevant come first and swap in the post's terms where they truthfully apply.",
  balanced: "Rewrite bullets so each one speaks to a requirement in the post, keeping every fact accurate.",
  bold: "Rebuild the profile and every bullet around the post's top requirements, aggressively mirroring its keywords wherever the facts support it.",
};

/** The instructions sent with each run, built from the settings. Shown and editable in the UI. */
export function buildUserPrompt(task, st) {
  const parts = [];
  if (task !== "letter") {
    parts.push(`## CV
- Return the tailored CV in "cv". Keep the candidate's name, contact details, education and languages out of it; those are added separately.
- "title": a one-line headline aimed at this role.
- "profile": 3–4 sentences, ${st.cvTone.toLowerCase()} tone, naming the post's most important requirements the candidate genuinely meets.
- "experience": every role from the facts, newest first, with exact company names and dates.${st.keepTitles ? " Keep each job title exactly as written." : " You may adjust job titles slightly to match the post's wording, but never inflate seniority."} Up to ${st.bulletsPerRole} bullets per role, the most relevant first.
- "projects": the ${st.maxProjects} projects most relevant to this post, with url (empty string if none) and stack.
- "skills": 4–6 groups, each a label and a comma-separated list, ordered by relevance to the post. Put the post's must-have technologies first when the candidate has them.
- ${REWRITE_TEXT[st.rewrite]}
- Length: ${st.pages === "one" ? "fit one Letter page; be ruthless about cutting" : "up to two pages"}.`);
  }
  if (task !== "cv") {
    parts.push(`## Cover letter
- Return it in "cover_letter": subject line, greeting, body paragraphs, and a closing line (e.g. "Best regards,"). The signature is added separately.
- About ${st.letterWords} words in the body, ${st.letterTone.toLowerCase()} tone, 3–4 paragraphs.
- Greeting: ${st.hiringManager ? `address ${st.hiringManager} by name` : "use the hiring manager's name if the post gives one, otherwise \"Dear Hiring Team,\""}.
- Open with why this role at this company, not with "I am writing to apply".
- Prove fit with two or three specific achievements from the facts that map to the post's top requirements.${st.motivation ? `\n- Why the candidate wants this job, in their words: ${st.motivation}` : ""}
- ${st.callToAction ? "End with a short, confident call to action." : "End politely without a call to action."}`);
  }
  parts.push(`## Analysis
- "match_score": an honest 0–100 for how well the real facts fit the post.
- "matched_keywords": the post's key skills and terms the CV now covers.
- "missing_keywords": requirements the facts don't show.
- "changes": 3–6 short notes on what you changed and why.`);
  const general = [`Use ${st.spelling === "UK" ? "British" : "American"} spelling.`];
  if (st.strict) general.push("Strict mode: do not add any skill, tool or number that isn't in the facts, even if the post asks for it.");
  if (st.focus.trim()) general.push(`Make sure these come through clearly: ${st.focus.trim()}.`);
  if (st.extra.trim()) general.push(st.extra.trim());
  parts.push(`## Also\n${general.map((g) => `- ${g}`).join("\n")}`);
  return parts.join("\n\n");
}

/** The facts Claude may use: the chosen CV plus everything in the portfolio. */
export function buildSource(cv, { projects = [], skills = [], timeline = [], profile }) {
  const { name, contact, links, fileName, label, ...rest } = cv;
  return {
    name,
    base_cv: rest,
    portfolio_projects: projects.map((p) => ({ title: p.title, highlights: p.description, tech: p.tags, url: p.live_url || "" })),
    portfolio_skills: skills.map((s) => ({ name: s.name, category: s.category, details: s.description })),
    portfolio_timeline: timeline.map((t) => ({ type: t.type, title: t.title, company: t.company, dates: t.year, details: t.description })),
    about: profile?.description || "",
  };
}

/** Streams one run. Calls onProgress({phase, chars}) and resolves with {result, model, usage}. */
export async function runTailor({ task, job, source, settings, systemPrompt, userPrompt, signal, onProgress }) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("You're signed out. Sign in again.");

  const res = await fetch(`${process.env.REACT_APP_SUPABASE_URL}/functions/v1/cv-tailor`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: process.env.REACT_APP_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ task, job, source, settings, systemPrompt, userPrompt }),
  });

  if (!res.ok) {
    if (res.status === 404) throw new Error("The cv-tailor function isn't deployed yet. Run: supabase functions deploy cv-tailor");
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `Request failed (${res.status}).`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event.type === "progress") onProgress?.(event);
      else if (event.type === "error") throw new Error(event.message);
      else if (event.type === "done") return event;
    }
  }
  throw new Error("The connection closed before Claude finished. Try again.");
}

/* ------------------------ saved settings and history ------------------------ */

const SETTINGS_KEY = "cv-ai-settings";
const PROMPT_KEY = "cv-ai-system-prompt";
const HISTORY_KEY = "cv-ai-history";

const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: settings just won't persist */
  }
};

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...read(SETTINGS_KEY, {}) });
export const saveSettings = (s) => write(SETTINGS_KEY, s);
export const loadSystemPrompt = () => read(PROMPT_KEY, null) || DEFAULT_SYSTEM_PROMPT;
export const saveSystemPrompt = (p) => write(PROMPT_KEY, p === DEFAULT_SYSTEM_PROMPT ? null : p);
export const loadHistory = () => read(HISTORY_KEY, []);
export const saveHistory = (h) => write(HISTORY_KEY, h.slice(0, 12));
