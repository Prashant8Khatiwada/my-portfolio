import React, { useEffect, useMemo, useState } from "react";
import { Braces, Check, ChevronDown, Github, Linkedin, Mail, MousePointerClick } from "lucide-react";
import { Button, Skeleton, JsonAssistant, Popover, useToast } from "./adminUI";
import EditorShell, { useDraft, useJustSaved } from "./EditorShell";
import { CanvasField, CanvasInput, CanvasTextarea, LinkRow } from "./SectionCanvas";
import { reword, rewordTitle } from "../../lib/copy";
import { cn } from "../../lib/utils";

const KEYS = ["name", "title", "description", "availability_status", "github_url", "linkedin_url", "email"];
const AVAILABILITY = ["Available for freelance work", "Open to full-time roles", "Booked until next month", "Not taking new work"];
const INTRO_LIMIT = 280;

/**
 * The form starts from what the site shows. Older database text is swapped for rewritten copy on
 * the site (src/lib/copy.js), so editing the raw value would mean editing words nobody sees.
 */
function fromProfile(p) {
  const values = Object.fromEntries(KEYS.map((k) => [k, p?.[k] || ""]));
  values.title = values.title ? rewordTitle(values.title) : "";
  values.description = values.description ? reword(values.description) : "";
  return values;
}

const TEMPLATE = {
  name: "Prashant Khatiwada", title: "Senior Software Engineer", description: "...",
  availability_status: "Available for freelance work", github_url: "https://github.com/...",
  linkedin_url: "https://linkedin.com/in/...", email: "email@example.com",
};

function AvailabilityPicker({ value, onChange }) {
  const [custom, setCustom] = useState("");
  return (
    <Popover
      align="left"
      side="top"
      className="z-[60]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="group inline-flex items-center gap-2 rounded-full border border-[#171b2e]/25 bg-white/50 px-3.5 py-1.5 text-sm font-medium text-[#171b2e] transition-colors hover:bg-white/80"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          {value || "Set your availability"}
          <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform group-aria-expanded:rotate-180" />
        </button>
      )}
    >
      <div className="w-72 p-1">
        {AVAILABILITY.map((a) => (
          <button
            key={a}
            type="button"
            data-close
            onClick={() => onChange(a)}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
          >
            {a}
            {value === a && <Check className="h-4 w-4 text-primary" />}
          </button>
        ))}
        <div className="mt-1 flex gap-1.5 border-t border-border p-1.5 pt-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault(); // inside the editor's form: don't submit it
              if (custom.trim()) onChange(custom.trim());
              setCustom("");
            }}
            placeholder="Write your own, press Enter…"
            aria-label="Custom availability"
            className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/30"
          />
          <Button
            size="sm"
            variant="secondary"
            data-close
            onClick={() => { if (custom.trim()) onChange(custom.trim()); setCustom(""); }}
          >
            Use
          </Button>
        </div>
      </div>
    </Popover>
  );
}

export default function HeroTab({ profile, loading, saveProfile, saving }) {
  const toast = useToast();
  const initial = useMemo(() => fromProfile(profile), [profile]);
  const { draft, set, setDraft, reset, dirty, discard } = useDraft(initial);
  const [justSaved, flashSaved] = useJustSaved();
  const [jsonOpen, setJsonOpen] = useState(false);

  useEffect(() => reset(initial), [initial, reset]);

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.name.trim() || !draft.title.trim()) return toast("Your name and title are required.", "warning");
    const payload = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()]));
    if (await saveProfile(payload)) { reset(payload); flashSaved(); toast("Hero saved. It's live on your site."); }
  };

  const preview = useMemo(() => ({ section: "hero", data: { profile: { ...profile, ...draft } } }), [profile, draft]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[420px] w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const introLen = draft.description.length;
  const first = draft.name.trim().split(/\s+/)[0] || "Your name";

  return (
    <>
      <EditorShell
        variant="embedded"
        title="Hero"
        subtitle="The first screen visitors see"
        dirty={dirty}
        saving={saving}
        justSaved={justSaved}
        onSubmit={submit}
        onDiscard={discard}
        preview={preview}
        width="max-w-4xl"
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <MousePointerClick className="h-4 w-4" /> Click any text below to change it.
            </p>
            <Button variant="ghost" size="sm" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
          </div>

          {/* The hero, as visitors see it, with every piece editable in place. */}
          <section aria-label="Hero content" className="relative rounded-2xl bg-[#ffb11b] text-[#171b2e] shadow-soft ring-1 ring-black/5">
            {/* Only the watermark is clipped, so the availability menu can open past the card. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
              <div className="absolute -right-6 -top-10 select-none font-display text-[9rem] font-extrabold uppercase leading-none tracking-tight text-[#171b2e]/[0.06] sm:text-[13rem]">
                {first}
              </div>
            </div>
            <div className="relative space-y-7 p-6 sm:p-10">
              <CanvasField label="Your name" tone="hero">
                {(id) => (
                  <CanvasInput
                    id={id}
                    value={draft.name}
                    onChange={(v) => set("name", v)}
                    placeholder="Your full name"
                    className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl"
                  />
                )}
              </CanvasField>

              <CanvasField label="Title" tone="hero" hint="Your site adds “in Kathmandu” after it.">
                {(id) => (
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <CanvasInput
                      id={id}
                      value={draft.title}
                      onChange={(v) => set("title", v)}
                      placeholder="Senior Software Engineer"
                      className="font-display text-2xl font-bold sm:text-3xl"
                      autoWidth
                    />
                    <span className="font-display text-2xl font-bold text-[#171b2e]/45 sm:text-3xl">in Kathmandu</span>
                  </div>
                )}
              </CanvasField>

              <CanvasField
                label="Introduction"
                tone="hero"
                hint={<span className={cn("tabular-nums", introLen > INTRO_LIMIT && "font-semibold text-red-800")}>{introLen} / {INTRO_LIMIT}</span>}
              >
                {(id) => (
                  <CanvasTextarea
                    id={id}
                    value={draft.description}
                    onChange={(v) => set("description", v)}
                    placeholder="One to three sentences about what you build and for whom."
                    className="max-w-xl text-lg leading-snug sm:text-xl"
                  />
                )}
              </CanvasField>

              <CanvasField label="Availability" tone="hero">
                {() => <AvailabilityPicker value={draft.availability_status} onChange={(v) => set("availability_status", v)} />}
              </CanvasField>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card shadow-soft">
            <div className="border-b border-border px-5 py-4 sm:px-6">
              <h3 className="text-sm font-semibold text-foreground">Contact links</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Shown in your site's footer and contact section.</p>
            </div>
            <div className="divide-y divide-border">
              <LinkRow icon={Mail} label="Email" type="email" value={draft.email} onChange={(v) => set("email", v)} placeholder="you@example.com" href={draft.email && `mailto:${draft.email}`} />
              <LinkRow icon={Github} label="GitHub" type="url" value={draft.github_url} onChange={(v) => set("github_url", v)} placeholder="https://github.com/…" href={draft.github_url} />
              <LinkRow icon={Linkedin} label="LinkedIn" type="url" value={draft.linkedin_url} onChange={(v) => set("linkedin_url", v)} placeholder="https://linkedin.com/in/…" href={draft.linkedin_url} />
            </div>
          </section>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import hero content"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setDraft((d) => ({ ...d, ...Object.fromEntries(Object.entries(p).filter(([k]) => KEYS.includes(k)).map(([k, v]) => [k, v || ""])) }));
          setJsonOpen(false);
          toast("Loaded. Review it, then save.", "info");
        }}
      />
    </>
  );
}
