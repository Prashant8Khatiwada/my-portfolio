import React, { useEffect, useMemo, useState } from "react";
import { Braces, Github, Linkedin, Mail } from "lucide-react";
import { Button, Field, Input, Textarea, Skeleton, JsonAssistant, useToast } from "./adminUI";
import EditorShell, { EditorSection, WordingNotice, useDraft, useJustSaved } from "./EditorShell";
import { reword, rewordTitle } from "../../lib/copy";
import { cn } from "../../lib/utils";

const KEYS = ["name", "title", "description", "availability_status", "github_url", "linkedin_url", "email"];
const fromProfile = (p) => Object.fromEntries(KEYS.map((k) => [k, p?.[k] || ""]));
const AVAILABILITY = ["Available for freelance work", "Open to full-time roles", "Booked until next month", "Not taking new work"];

const TEMPLATE = {
  name: "Prashant Khatiwada", title: "Frontend Developer", description: "...",
  availability_status: "Available for freelance work", github_url: "https://github.com/...",
  linkedin_url: "https://linkedin.com/in/...", email: "email@example.com",
};

function IconInput({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-9" {...props} />
    </div>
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
    if (await saveProfile(draft)) { reset(draft); flashSaved(); toast("Hero section saved"); }
  };

  const preview = useMemo(() => ({ section: "hero", data: { profile: { ...profile, ...draft } } }), [profile, draft]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const introLen = draft.description.length;

  return (
    <>
      <EditorShell
        variant="embedded"
        title="Hero section"
        subtitle="The first screen visitors see"
        dirty={dirty}
        saving={saving}
        justSaved={justSaved}
        onSubmit={submit}
        onDiscard={discard}
        preview={preview}
      >
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-muted-foreground">Changes appear on your site as soon as you save.</p>
            <Button variant="ghost" size="sm" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
          </div>

          <EditorSection title="Headline">
            <Field label="Your name" required>
              <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Prashant Khatiwada" className="h-11 text-base font-medium" />
            </Field>
            <Field label="Title" required hint="What you do, in a few words.">
              {(id) => (
                <div className="space-y-2">
                  <Input id={id} value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Senior Software Engineer" />
                  <WordingNotice value={draft.title} shown={rewordTitle(draft.title)} onUse={(v) => set("title", v)}>
                    This title is replaced on your site by:
                  </WordingNotice>
                </div>
              )}
            </Field>
            <Field label="Availability" hint="Shown as a status pill.">
              {(id) => (
                <div className="space-y-2">
                  <Input id={id} value={draft.availability_status} onChange={(e) => set("availability_status", e.target.value)} placeholder="Available for freelance work" />
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABILITY.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => set("availability_status", a)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs transition-colors",
                          draft.availability_status === a ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Field>
          </EditorSection>

          <EditorSection title="Introduction" description="One to three sentences about what you build and for whom.">
            <Textarea
              aria-label="Introduction"
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              rows={5}
              className="text-[15px]"
              placeholder="Full stack and frontend developer. I build…"
            />
            <WordingNotice value={draft.description} shown={reword(draft.description)} onUse={(v) => set("description", v)}>
              This is older text, so your site shows a rewritten version instead. Use it (or write your own) and save so your edits show:
            </WordingNotice>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Short reads better on phones.</span>
              <span className={cn("tabular-nums", introLen > 280 ? "text-warning" : "text-muted-foreground")}>{introLen} / 280</span>
            </div>
          </EditorSection>

          <EditorSection title="Contact & links">
            <Field label="Email">
              <IconInput icon={Mail} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="GitHub">
                <IconInput icon={Github} type="url" value={draft.github_url} onChange={(e) => set("github_url", e.target.value)} placeholder="https://github.com/…" />
              </Field>
              <Field label="LinkedIn">
                <IconInput icon={Linkedin} type="url" value={draft.linkedin_url} onChange={(e) => set("linkedin_url", e.target.value)} placeholder="https://linkedin.com/in/…" />
              </Field>
            </div>
          </EditorSection>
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
          toast("Loaded into the form — review, then save.", "info");
        }}
      />
    </>
  );
}
