import React, { useState, useEffect, useMemo } from "react";
import { BarChart3, Braces, CalendarDays, FileText, Lock } from "lucide-react";
import {
  Button, Card, CardHeader, CardBody, Field, Input, Textarea, PageHeader, Skeleton,
  JsonAssistant, UnsavedBar, useToast,
} from "./adminUI";

const EMPTY = {
  about_title: "", about_subtitle: "",
  about_description_1: "", about_description_2: "",
  stats_experience: "", stats_clients: "", stats_technologies: "",
};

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
  if (!date) return null;
  const ms = Date.now() - new Date(date).getTime();
  if (Number.isNaN(ms) || ms < 0) return null;
  const years = ms / (365.25 * 86400000);
  return years < 1 ? "<1" : `${Math.floor(years)}+`;
}

export default function AboutTab({ profile, loading, saveProfile, saving, projectsCount = 0 }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [jsonOpen, setJsonOpen] = useState(false);
  const initial = useMemo(() => fromProfile(profile), [profile]);

  useEffect(() => setForm(initial), [initial]);

  const dirty = useMemo(() => Object.keys(EMPTY).some((k) => form[k] !== initial[k]), [form, initial]);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try { await saveProfile({ ...form, stats_projects: String(projectsCount) }); } catch { /* toast shown by mutation */ }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const stats = [
    { label: "Years experience", value: yearsSince(form.stats_experience) ?? "—" },
    { label: "Projects", value: projectsCount },
    { label: "Happy clients", value: form.stats_clients || "—" },
    { label: "Technologies", value: form.stats_technologies || "—" },
  ];

  return (
    <div>
      <PageHeader
        title="About"
        description="Your story and the numbers shown in the About section."
        actions={<Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>}
      />

      <form id="about-form" onSubmit={submit} className="space-y-6">
        <Card>
          <CardHeader icon={FileText} title="Story" description="Two short paragraphs work best." />
          <CardBody className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Section title" required>
              <Input value={form.about_title} onChange={set("about_title")} placeholder="About Me" required />
            </Field>
            <Field label="Eyebrow / subtitle" required>
              <Input value={form.about_subtitle} onChange={set("about_subtitle")} placeholder="Get To Know Me" required />
            </Field>
            <Field label="First paragraph" className="md:col-span-2">
              <Textarea value={form.about_description_1} onChange={set("about_description_1")} rows={4} placeholder="Who you are and what you do…" />
            </Field>
            <Field label="Second paragraph" optional className="md:col-span-2">
              <Textarea value={form.about_description_2} onChange={set("about_description_2")} rows={4} placeholder="What drives you, how you work…" />
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader icon={BarChart3} title="Stats" description="Counters shown beside your bio." />
          <CardBody>
            <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-background/60 px-4 py-4">
                  <p className="font-display text-2xl font-semibold text-foreground tabular-nums">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Career start date" hint="Years of experience are worked out from this.">
                {(id) => (
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id={id} type="date" className="pl-9" value={form.stats_experience} onChange={set("stats_experience")} />
                  </div>
                )}
              </Field>
              <Field label="Projects completed" hint="Counted automatically from Projects.">
                {(id) => (
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                    <Input id={id} value={projectsCount} disabled readOnly />
                  </div>
                )}
              </Field>
              <Field label="Happy clients">
                <Input inputMode="numeric" value={form.stats_clients} onChange={set("stats_clients")} placeholder="20" />
              </Field>
              <Field label="Technologies">
                <Input inputMode="numeric" value={form.stats_technologies} onChange={set("stats_technologies")} placeholder="10" />
              </Field>
            </div>
          </CardBody>
        </Card>
      </form>

      <UnsavedBar dirty={dirty} saving={saving} onDiscard={() => setForm(initial)} formId="about-form" />

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import about content"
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
