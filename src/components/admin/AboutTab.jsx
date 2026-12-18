import React, { useEffect, useMemo, useState } from "react";
import { Braces, CalendarDays, Lock } from "lucide-react";
import { Button, Field, Input, Textarea, Skeleton, JsonAssistant, useToast } from "./adminUI";
import EditorShell, { EditorSection, WordingNotice, useDraft, useJustSaved } from "./EditorShell";
import { reword } from "../../lib/copy";

function fromProfile(p) {
  const validDate = p?.stats_experience && p.stats_experience.includes("-");
  return {
    about_title: p?.about_title || "",
    about_subtitle: p?.about_subtitle || "",
    about_description_1: p?.about_description_1 || "",
    about_description_2: p?.about_description_2 || "",
    stats_experience: validDate ? p.stats_experience : "",
    stats_clients: p?.stats_clients || "",
    stats_technologies: p?.stats_technologies || "",
  };
}

const TEMPLATE = {
  about_title: "About Me", about_subtitle: "Get To Know Me",
  about_description_1: "Bio paragraph 1...", about_description_2: "Bio paragraph 2...",
  stats_experience: "2023-01-01", stats_clients: "20", stats_technologies: "10",
};

function yearsSince(date) {
  if (!date) return "—";
  const ms = Date.now() - new Date(date).getTime();
  if (Number.isNaN(ms) || ms < 0) return "—";
  const years = ms / (365.25 * 86400000);
  return years < 1 ? "<1" : `${Math.floor(years)}+`;
}

const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export default function AboutTab({ profile, loading, saveProfile, saving, projectsCount = 0 }) {
  const toast = useToast();
  const initial = useMemo(() => fromProfile(profile), [profile]);
  const { draft, set, setDraft, reset, dirty, discard } = useDraft(initial);
  const [justSaved, flashSaved] = useJustSaved();
  const [jsonOpen, setJsonOpen] = useState(false);

  useEffect(() => reset(initial), [initial, reset]);

  const submit = async (e) => {
    e.preventDefault();
    if (await saveProfile({ ...draft, stats_projects: String(projectsCount) })) { reset(draft); flashSaved(); toast("About section saved"); }
  };

  const preview = useMemo(() => ({ section: "about", data: { profile: { ...profile, ...draft } } }), [profile, draft]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  const stats = [
    { label: "Years experience", value: yearsSince(draft.stats_experience) },
    { label: "Projects", value: projectsCount },
    { label: "Happy clients", value: draft.stats_clients || "—" },
    { label: "Technologies", value: draft.stats_technologies || "—" },
  ];

  return (
    <>
      <EditorShell
        variant="embedded"
        title="About section"
        subtitle="Your story and the numbers beside it"
        dirty={dirty}
        saving={saving}
        justSaved={justSaved}
        onSubmit={submit}
        onDiscard={discard}
        preview={preview}
      >
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-muted-foreground">Write like you talk. Short paragraphs, concrete examples.</p>
            <Button variant="ghost" size="sm" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
          </div>

          <EditorSection title="Heading">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Small label above" hint="e.g. “Get to know me”">
                <Input value={draft.about_subtitle} onChange={(e) => set("about_subtitle", e.target.value)} placeholder="Get To Know Me" />
              </Field>
              <Field label="Section title">
                <Input value={draft.about_title} onChange={(e) => set("about_title", e.target.value)} placeholder="About Me" />
              </Field>
            </div>
          </EditorSection>

          <EditorSection title="Your story">
            <Field label="First paragraph" hint={`${wordCount(draft.about_description_1)} words · who you are and what you do.`}>
              {(id) => (
                <div className="space-y-2">
                  <Textarea id={id} value={draft.about_description_1} onChange={(e) => set("about_description_1", e.target.value)} rows={5} className="text-[15px]" />
                  <WordingNotice value={draft.about_description_1} shown={reword(draft.about_description_1)} onUse={(v) => set("about_description_1", v)}>
                    This is older text, so your site shows a rewritten version instead:
                  </WordingNotice>
                </div>
              )}
            </Field>
            <Field label="Second paragraph" optional hint={`${wordCount(draft.about_description_2)} words · how you work, what drives you.`}>
              {(id) => (
                <div className="space-y-2">
                  <Textarea id={id} value={draft.about_description_2} onChange={(e) => set("about_description_2", e.target.value)} rows={5} className="text-[15px]" />
                  <WordingNotice value={draft.about_description_2} shown={reword(draft.about_description_2)} onUse={(v) => set("about_description_2", v)}>
                    This is older text, so your site shows a rewritten version instead:
                  </WordingNotice>
                </div>
              )}
            </Field>
          </EditorSection>

          <EditorSection title="Stats" description="Counters shown beside your bio.">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-background px-4 py-3.5">
                  <p className="font-display text-2xl font-semibold tabular-nums text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Career start date" hint="Years of experience are counted from this.">
                {(id) => (
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id={id} type="date" className="pl-9" value={draft.stats_experience} onChange={(e) => set("stats_experience", e.target.value)} />
                  </div>
                )}
              </Field>
              <Field label="Projects completed" hint="Counted from your Projects automatically.">
                {(id) => (
                  <div className="relative">
                    <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input id={id} value={projectsCount} disabled readOnly />
                  </div>
                )}
              </Field>
              <Field label="Happy clients">
                <Input inputMode="numeric" value={draft.stats_clients} onChange={(e) => set("stats_clients", e.target.value)} placeholder="20" />
              </Field>
              <Field label="Technologies">
                <Input inputMode="numeric" value={draft.stats_technologies} onChange={(e) => set("stats_technologies", e.target.value)} placeholder="10" />
              </Field>
            </div>
          </EditorSection>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import about content"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setDraft((d) => ({ ...d, ...Object.fromEntries(Object.entries(p).filter(([k]) => k in d).map(([k, v]) => [k, v == null ? "" : String(v)])) }));
          setJsonOpen(false);
          toast("Loaded into the form — review, then save.", "info");
        }}
      />
    </>
  );
}
