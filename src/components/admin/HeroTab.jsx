import React, { useState, useEffect, useMemo } from "react";
import { Braces, Github, Linkedin, Mail, Sparkles, UserRound } from "lucide-react";
import {
  Button, Card, CardHeader, CardBody, Field, Input, Textarea, PageHeader, Skeleton,
  JsonAssistant, UnsavedBar, useToast,
} from "./adminUI";

const EMPTY = { name: "", title: "", description: "", availability_status: "", github_url: "", linkedin_url: "", email: "" };

const fromProfile = (p) => Object.fromEntries(Object.keys(EMPTY).map((k) => [k, p?.[k] || ""]));

const TEMPLATE = {
  name: "Prashant Khatiwada",
  title: "Frontend Developer",
  description: "...",
  availability_status: "Available for freelance work",
  github_url: "https://github.com/...",
  linkedin_url: "https://linkedin.com/in/...",
  email: "email@example.com",
};

function IconInput({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      <Input className="pl-9" {...props} />
    </div>
  );
}

export default function HeroTab({ profile, loading, saveProfile, saving }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [jsonOpen, setJsonOpen] = useState(false);
  const initial = useMemo(() => fromProfile(profile), [profile]);

  useEffect(() => setForm(initial), [initial]);

  const dirty = useMemo(() => Object.keys(EMPTY).some((k) => form[k] !== initial[k]), [form, initial]);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try { await saveProfile(form); } catch { /* toast shown by mutation */ }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Hero"
        description="The first thing visitors see: your name, headline and a short introduction."
        actions={<Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>}
      />

      <form id="hero-form" onSubmit={submit} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader icon={UserRound} title="Identity" description="How you introduce yourself." />
            <CardBody className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="Full name" required>
                <Input value={form.name} onChange={set("name")} placeholder="Prashant Khatiwada" required />
              </Field>
              <Field label="Professional title" required>
                <Input value={form.title} onChange={set("title")} placeholder="Frontend Developer" required />
              </Field>
              <Field label="Availability" hint="Shown as a status pill, e.g. “Open to work”." className="md:col-span-2">
                <Input value={form.availability_status} onChange={set("availability_status")} placeholder="Available for freelance work" />
              </Field>
              <Field label="Short introduction" hint={`${form.description.length} characters · 1–3 sentences reads best.`} className="md:col-span-2">
                <Textarea value={form.description} onChange={set("description")} rows={5} placeholder="I'm a developer who…" />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={Mail} title="Contact & links" description="Where people can reach you." />
            <CardBody className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="Email" className="md:col-span-2">
                <IconInput icon={Mail} type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" />
              </Field>
              <Field label="GitHub">
                <IconInput icon={Github} type="url" value={form.github_url} onChange={set("github_url")} placeholder="https://github.com/…" />
              </Field>
              <Field label="LinkedIn">
                <IconInput icon={Linkedin} type="url" value={form.linkedin_url} onChange={set("linkedin_url")} placeholder="https://linkedin.com/in/…" />
              </Field>
            </CardBody>
          </Card>
        </div>

        {/* Live preview */}
        <div className="xl:col-span-1">
          <Card className="xl:sticky xl:top-24 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Preview</p>
              <Sparkles className="w-4 h-4 text-brand" />
            </div>
            <div className="bg-gradient-to-br from-brand/15 via-transparent to-primary/10 p-6">
              {form.availability_status && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {form.availability_status}
                </span>
              )}
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.05] tracking-tight text-foreground break-words">
                {form.name || "Your name"}
              </h2>
              <p className="mt-1 text-sm font-medium text-primary">{form.title || "Your title"}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground line-clamp-6">
                {form.description || "Your short introduction will appear here."}
              </p>
              <div className="mt-5 flex gap-2">
                {[form.github_url && Github, form.linkedin_url && Linkedin, form.email && Mail].filter(Boolean).map((Icon, i) => (
                  <span key={i} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground">
                    <Icon className="w-4 h-4" />
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </form>

      <UnsavedBar dirty={dirty} saving={saving} onDiscard={() => setForm(initial)} formId="hero-form" />

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import hero content"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setForm((f) => ({ ...f, ...Object.fromEntries(Object.entries(p).filter(([k]) => k in f)) }));
          setJsonOpen(false);
          toast("Loaded into the form — review, then save.", "info");
        }}
      />
    </div>
  );
}
