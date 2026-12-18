import React, { useEffect, useMemo, useState } from "react";
import { Braces, CalendarDays, ChevronDown, MousePointerClick } from "lucide-react";
import { Button, Field, Input, Skeleton, JsonAssistant, useToast } from "./adminUI";
import EditorShell, { useDraft, useJustSaved } from "./EditorShell";
import { CanvasField, CanvasInput, CanvasTextarea } from "./SectionCanvas";
import { aboutHeadline, reword } from "../../lib/copy";
import { cn } from "../../lib/utils";

/** Starts from the words the site shows; see HeroTab for why. */
function fromProfile(p) {
  const [lineTop, lineBottom] = aboutHeadline(p);
  const validDate = p?.stats_experience && p.stats_experience.includes("-");
  return {
    about_description_1: p?.about_description_1 ? reword(p.about_description_1) : "",
    about_description_2: p?.about_description_2 ? reword(p.about_description_2) : "",
    about_title: lineTop,
    about_subtitle: lineBottom,
    stats_experience: validDate ? p.stats_experience : "",
    stats_clients: p?.stats_clients || "",
    stats_technologies: p?.stats_technologies || "",
  };
}

const TEMPLATE = {
  about_description_1: "Bio paragraph 1...", about_description_2: "Bio paragraph 2...",
  about_title: "Intern in 2022.", about_subtitle: "Senior by 2025.",
  stats_experience: "2023-01-01", stats_clients: "20", stats_technologies: "10",
};

const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

function Words({ text, ideal }) {
  const n = wordCount(text);
  return <span className={cn("tabular-nums", n > ideal && "font-semibold text-amber-700")}>{n} words{n > ideal ? ` · aim for under ${ideal}` : ""}</span>;
}

export default function AboutTab({ profile, loading, saveProfile, saving, projectsCount = 0 }) {
  const toast = useToast();
  const initial = useMemo(() => fromProfile(profile), [profile]);
  const { draft, set, setDraft, reset, dirty, discard } = useDraft(initial);
  const [justSaved, flashSaved] = useJustSaved();
  const [jsonOpen, setJsonOpen] = useState(false);
  const [extraOpen, setExtraOpen] = useState(false);

  useEffect(() => reset(initial), [initial, reset]);

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.about_description_1.trim()) return toast("Write at least the first paragraph.", "warning");
    if (!draft.about_title.trim() || !draft.about_subtitle.trim()) return toast("Both headline lines are needed.", "warning");
    if (await saveProfile({ ...draft, stats_projects: String(projectsCount) })) { reset(draft); flashSaved(); toast("About saved. It's live on your site."); }
  };

  const preview = useMemo(() => ({ section: "about", data: { profile: { ...profile, ...draft } } }), [profile, draft]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[480px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <>
      <EditorShell
        variant="embedded"
        title="About"
        subtitle="Your story, in your own words"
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
              <MousePointerClick className="h-4 w-4" /> Click the text to edit it. Write like you talk.
            </p>
            <Button variant="ghost" size="sm" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
          </div>

          <section aria-label="About content" className="relative overflow-hidden rounded-2xl bg-[#f2f5f8] text-[#171b2e] shadow-soft ring-1 ring-[#171b2e]/10">
            <div className="border-b border-[#171b2e]/10 px-6 pb-6 pt-6 sm:px-10 sm:pt-8">
              <CanvasField tone="ground" label="Headline" hint="Two short lines. They slide across the screen behind your photo.">
                {(id) => (
                  <div className="space-y-0.5">
                    <CanvasInput id={id} value={draft.about_title} onChange={(v) => set("about_title", v)} placeholder="Intern in 2022." aria-label="Headline, first line" className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl" />
                    <CanvasInput value={draft.about_subtitle} onChange={(v) => set("about_subtitle", v)} placeholder="Senior by 2025." aria-label="Headline, second line" className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl" />
                  </div>
                )}
              </CanvasField>
            </div>
            <div className="space-y-7 p-6 sm:p-10">
              <CanvasField tone="ground" label="First paragraph" hint={<Words text={draft.about_description_1} ideal={70} />}>
                {(id) => (
                  <CanvasTextarea
                    id={id}
                    value={draft.about_description_1}
                    onChange={(v) => set("about_description_1", v)}
                    placeholder="Where you started and what you've built since."
                    className="text-xl font-semibold leading-[1.3] sm:text-2xl"
                  />
                )}
              </CanvasField>
              <CanvasField tone="ground" label="Second paragraph · optional" hint={<Words text={draft.about_description_2} ideal={45} />}>
                {(id) => (
                  <CanvasTextarea
                    id={id}
                    value={draft.about_description_2}
                    onChange={(v) => set("about_description_2", v)}
                    placeholder="How you like to work, in a sentence or two."
                    className="text-xl font-semibold leading-[1.3] sm:text-2xl"
                  />
                )}
              </CanvasField>
            </div>
          </section>

          {/* Kept for older layouts and the CV; the current site doesn't show them. */}
          <section className="rounded-xl border border-border bg-card shadow-soft">
            <button type="button" onClick={() => setExtraOpen((o) => !o)} aria-expanded={extraOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6">
              <span>
                <span className="block text-sm font-semibold text-foreground">Stats</span>
                <span className="block text-xs text-muted-foreground">Not shown by the current site design. Kept in case you bring them back.</span>
              </span>
              <ChevronDown className={cn("h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform", extraOpen && "rotate-180")} />
            </button>
            {extraOpen && (
              <div className="grid grid-cols-1 gap-4 border-t border-border px-5 py-5 sm:grid-cols-2 sm:px-6">
                <Field label="Career start date">
                  {(id) => (
                    <div className="relative">
                      <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input id={id} type="date" className="pl-9" value={draft.stats_experience} onChange={(e) => set("stats_experience", e.target.value)} />
                    </div>
                  )}
                </Field>
                <Field label="Projects" hint="Counted from your Projects.">
                  <Input value={projectsCount} disabled readOnly />
                </Field>
                <Field label="Happy clients">
                  <Input inputMode="numeric" value={draft.stats_clients} onChange={(e) => set("stats_clients", e.target.value)} placeholder="20" />
                </Field>
                <Field label="Technologies">
                  <Input inputMode="numeric" value={draft.stats_technologies} onChange={(e) => set("stats_technologies", e.target.value)} placeholder="10" />
                </Field>
              </div>
            )}
          </section>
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
          toast("Loaded. Review it, then save.", "info");
        }}
      />
    </>
  );
}
