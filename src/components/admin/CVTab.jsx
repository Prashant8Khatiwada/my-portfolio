import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Check, ChevronDown, Clock, Download, FileText, History, Loader2, Mail, RotateCcw,
  Settings2, Sparkles, Square, Trash2,
} from "lucide-react";
import { PDFViewer, pdf } from "@react-pdf/renderer";
import {
  Badge, Button, BulletEditor, Card, Field, Input, PageHeader, SegmentedControl, Select, Switch, Textarea, useToast,
} from "./adminUI";
import CVPdfDocument, { CoverLetterPdfDocument, loadCvFonts } from "./CVPdfDocument";
import { CV_PRESETS } from "./cvPresets";
import {
  CV_TONES, DEFAULT_SETTINGS, DEFAULT_SYSTEM_PROMPT, EFFORTS, LETTER_TONES, MODELS, REWRITE_LEVELS,
  buildSource, buildUserPrompt, loadHistory, loadSettings, loadSystemPrompt, runTailor, saveHistory,
  saveSettings, saveSystemPrompt,
} from "./cvAi";
import { cn } from "../../lib/utils";

const SECTIONS = [
  ["profile", "Profile"],
  ["experience", "Professional Experience"],
  ["projects", "Key Projects"],
  ["education", "Education"],
  ["skills", "Core Skills"],
  ["languages", "Languages"],
];

const byOrder = (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0);
const toLines = (text) => (text || "").split("\n").map((l) => l.replace(/^[\s•●*-]+/, "").trim()).filter(Boolean);
const slug = (t) => (t || "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");

// Same layout, filled from the admin-managed tables (keeps contact, education and languages from the presets).
function fromPortfolio({ profile, timeline, projects, skills }) {
  const base = CV_PRESETS.midFullstack;
  const groups = {};
  [...skills].sort(byOrder).forEach((sk) => (groups[sk.category || "Other"] ||= []).push(sk.name));
  return {
    ...base,
    label: "From portfolio data",
    fileName: "Prashant_Khatiwada_CV.pdf",
    title: profile?.title || base.title,
    profile: profile?.description || base.profile,
    experience: timeline.filter((t) => t.type === "work").sort(byOrder)
      .map((t) => ({ role: t.title, company: t.company, dates: t.year, bullets: toLines(t.description) })),
    projects: projects.filter((p) => p.featured).sort(byOrder).map((p) => ({
      title: p.title,
      bullets: toLines(p.description),
      url: p.live_url?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      stack: (p.tags || []).join(", "),
    })),
    skills: Object.entries(groups).map(([label, names]) => ({ label, text: names.join(", ") })),
  };
}

const ROLES = [...Object.entries(CV_PRESETS).map(([key, p]) => [key, p.label]), ["portfolio", "From portfolio"]];

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** A titled group inside a tab: no card of its own. */
function TabSection({ title, description, icon: Icon, children }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2.5">
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Panel({ title, description, icon: Icon, children, collapsible = false, defaultOpen = true, actions }) {
  const [open, setOpen] = useState(defaultOpen);
  const head = (
    <>
      {Icon && <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Icon className="h-3.5 w-3.5" /></span>}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
    </>
  );
  return (
    <Card className="overflow-hidden">
      {collapsible ? (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/40">
          {head}
          <ChevronDown className={cn("h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
      ) : (
        <div className="flex items-center gap-3 px-4 pt-4">{head}{actions}</div>
      )}
      {(!collapsible || open) && <div className="space-y-4 px-4 pb-4 pt-3">{children}</div>}
    </Card>
  );
}

function Chips({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const [v, label] = Array.isArray(o) ? o : [o, o];
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              value === v ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function Score({ value }) {
  const tone = value >= 75 ? "text-success" : value >= 50 ? "text-warning" : "text-destructive";
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 flex-shrink-0">
      <svg viewBox="0 0 52 52" className="h-full w-full -rotate-90">
        <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" className="stroke-muted" />
        <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" strokeLinecap="round" className={cn("stroke-current", tone)} strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      </svg>
      <span className={cn("absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums", tone)}>{value}</span>
    </div>
  );
}

const PROGRESS_TEXT = { thinking: "Reading the post and planning…", writing: "Writing…" };

export default function CVTab({ profile, skills = [], timeline = [], projects = [] }) {
  const toast = useToast();
  const [mode, setMode] = useState("tailor");
  const [role, setRole] = useState("seniorFullstack");
  const [sections, setSections] = useState({});
  const [titleOverride, setTitleOverride] = useState("");
  const [profileOverride, setProfileOverride] = useState("");
  const [fontState, setFontState] = useState("loading");
  const [downloading, setDownloading] = useState(null);
  const [view, setView] = useState("cv");

  // AI tailoring
  const [job, setJob] = useState({ company: "", role: "", description: "" });
  const [task, setTask] = useState("both");
  const [settings, setSettings] = useState(loadSettings);
  const [systemPrompt, setSystemPrompt] = useState(loadSystemPrompt);
  const [customInstructions, setCustomInstructions] = useState(null); // null = built from settings
  const [running, setRunning] = useState(null); // { phase, chars, started }
  const [result, setResult] = useState(null); // { cv, cover_letter, analysis, model, usage }
  const [history, setHistory] = useState(loadHistory);
  const abortRef = useRef(null);
  const [panel, setPanel] = useState("job");
  const [resultView, setResultView] = useState("match");
  const [settingsView, setSettingsView] = useState("model");

  useEffect(() => {
    loadCvFonts().then(() => setFontState("ready"), () => setFontState("error"));
  }, []);
  useEffect(() => saveSettings(settings), [settings]);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => saveSystemPrompt(systemPrompt), [systemPrompt]);

  const setSetting = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const base = useMemo(
    () => (role === "portfolio" ? fromPortfolio({ profile, timeline, projects, skills }) : CV_PRESETS[role]),
    [role, profile, timeline, projects, skills],
  );
  const builtInstructions = useMemo(() => buildUserPrompt(task, settings), [task, settings]);
  const instructions = customInstructions ?? builtInstructions;

  const tailored = mode === "tailor" && result?.cv;
  const cv = useMemo(() => {
    if (tailored) {
      return {
        ...base,
        ...result.cv,
        projects: (result.cv.projects || []).map((p) => ({ ...p, url: p.url || undefined })),
        fileName: `Prashant_Khatiwada_${slug(job.company) || "Tailored"}_CV.pdf`,
      };
    }
    return { ...base, title: titleOverride || base.title, profile: profileOverride || base.profile };
  }, [tailored, base, result, job.company, titleOverride, profileOverride]);
  const letter = mode === "tailor" ? result?.cover_letter : null;

  const previewCv = useDebounced(cv, 500);
  const previewLetter = useDebounced(letter, 500);
  const showing = view === "letter" && letter ? "letter" : "cv";

  /* ------------------------------ actions ------------------------------ */

  const generate = async () => {
    if (job.description.trim().length < 40) return toast("Paste the full job description first.", "warning");
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning({ phase: "thinking", chars: 0, started: Date.now() });
    try {
      const done = await runTailor({
        task,
        job,
        source: buildSource(base, { projects, skills, timeline, profile }),
        settings,
        systemPrompt,
        userPrompt: instructions,
        signal: controller.signal,
        onProgress: (p) => setRunning((r) => r && { ...r, ...p }),
      });
      const next = { ...done.result, model: done.model, usage: done.usage };
      setResult(next);
      setView(next.cv ? "cv" : "letter");
      setPanel("results");
      setResultView("match");
      const entry = { id: Date.now(), at: new Date().toISOString(), job, task, role, result: next };
      setHistory((h) => {
        const list = [entry, ...h];
        saveHistory(list);
        return list;
      });
      toast(`Tailored for ${job.company || "this job"}. Review it, then download.`);
    } catch (err) {
      if (err.name !== "AbortError") toast(err.message, "error");
    } finally {
      setRunning(null);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();

  const restore = (entry) => {
    setJob(entry.job);
    setTask(entry.task);
    if (entry.role) setRole(entry.role);
    setResult(entry.result);
    setView(entry.result.cv ? "cv" : "letter");
    setMode("tailor");
    setPanel("results");
    setResultView("match");
  };

  const removeHistory = (id) => setHistory((h) => {
    const list = h.filter((e) => e.id !== id);
    saveHistory(list);
    return list;
  });

  const editCv = (patch) => setResult((r) => ({ ...r, cv: { ...r.cv, ...patch } }));
  const editLetter = (patch) => setResult((r) => ({ ...r, cover_letter: { ...r.cover_letter, ...patch } }));
  const editList = (key, i, patch) => setResult((r) => ({
    ...r, cv: { ...r.cv, [key]: r.cv[key].map((item, j) => (j === i ? { ...item, ...patch } : item)) },
  }));

  const download = async (kind) => {
    setDownloading(kind);
    try {
      const doc = kind === "letter" ? <CoverLetterPdfDocument cv={cv} letter={letter} job={job} /> : <CVPdfDocument cv={cv} sections={sections} />;
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const fileName = kind === "letter" ? `Prashant_Khatiwada_${slug(job.company) || "Cover"}_Cover_Letter.pdf` : cv.fileName;
      Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  };

  /* ------------------------------ render ------------------------------ */

  const analysis = mode === "tailor" ? result?.analysis : null;
  const elapsed = running ? Math.round((Date.now() - running.started) / 1000) : 0;

  return (
    <div>
      <PageHeader
        title="CV & cover letters"
        description="Paste a job post and Claude tailors your CV and writes a cover letter, using only your real experience."
        actions={
          <>
            {letter && (
              <Button variant="secondary" icon={Mail} onClick={() => download("letter")} loading={downloading === "letter"} disabled={fontState !== "ready"}>
                Cover letter
              </Button>
            )}
            <Button icon={Download} onClick={() => download("cv")} loading={downloading === "cv"} disabled={fontState !== "ready"}>
              Download CV
            </Button>
          </>
        }
      >
        <SegmentedControl
          value={mode}
          onChange={setMode}
          options={[{ value: "tailor", label: "Tailor to a job", icon: Sparkles }, { value: "standard", label: "Standard CV", icon: FileText }]}
        />
      </PageHeader>

      <div className="flex flex-col gap-6 lg:h-[calc(100vh-250px)] lg:min-h-[640px] lg:flex-row">
        {/* ------------------------------ controls ------------------------------ */}
        {mode === "standard" ? (
        <div className="admin-scroll flex-shrink-0 space-y-4 lg:h-full lg:w-[400px] lg:overflow-y-auto lg:pr-1 xl:w-[440px]">
          <Panel title={mode === "tailor" ? "Starting point" : "Target role"} description={mode === "tailor" ? "The CV Claude tailors from. Your portfolio projects and skills are included too." : undefined} icon={FileText} collapsible={mode === "tailor"} defaultOpen={mode !== "tailor"}>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(key)}
                  aria-pressed={role === key}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                    role === key ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/15" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {mode === "standard" && (
              <>
                <Field label="Title override" optional><Input placeholder={base.title} value={titleOverride} onChange={(e) => setTitleOverride(e.target.value)} /></Field>
                <Field label="Profile override" optional hint="Leave empty to use the role's profile.">
                  <Textarea rows={5} value={profileOverride} onChange={(e) => setProfileOverride(e.target.value)} />
                </Field>
              </>
            )}
          </Panel>

          <Panel title="Sections" icon={Settings2} collapsible defaultOpen={false}>
            <div className="-my-1 divide-y divide-border">
              {SECTIONS.map(([key, label]) => (
                <Switch key={key} className="py-2.5" label={label} checked={sections[key] !== false} onChange={(v) => setSections((s) => ({ ...s, [key]: v }))} />
              ))}
            </div>
          </Panel>
        </div>
        ) : (
        <Card className="flex flex-shrink-0 flex-col overflow-hidden lg:h-full lg:w-[500px] xl:w-[580px]">
          <div role="tablist" aria-label="Tailoring" className="flex gap-1 border-b border-border px-2 pt-2">
            {[
              ["job", "Job", FileText],
              ["results", "Results", Check, !result],
              ["settings", "AI settings", Settings2],
              ["history", "History", History],
            ].map(([key, label, Icon, disabled]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={panel === key}
                disabled={disabled}
                onClick={() => setPanel(key)}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-t-lg px-3 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                  panel === key ? "text-foreground after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {key === "results" && analysis && <span className="rounded-full bg-success/15 px-1.5 text-[11px] tabular-nums text-success">{analysis.match_score}</span>}
                {key === "history" && history.length > 0 && <span className="rounded-full bg-muted px-1.5 text-[11px] tabular-nums">{history.length}</span>}
              </button>
            ))}
          </div>

          <div className="admin-scroll min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            {panel === "job" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Company"><Input value={job.company} onChange={(e) => setJob((j) => ({ ...j, company: e.target.value }))} placeholder="Acme Inc." /></Field>
                  <Field label="Role"><Input value={job.role} onChange={(e) => setJob((j) => ({ ...j, role: e.target.value }))} placeholder="Senior Frontend Engineer" /></Field>
                </div>
                <Field label="Job description" hint={`${job.description.trim().split(/\s+/).filter(Boolean).length} words`}>
                  <Textarea rows={9} value={job.description} onChange={(e) => setJob((j) => ({ ...j, description: e.target.value }))} placeholder="Paste the full job post here…" className="text-[13px] leading-relaxed" />
                </Field>
                <Field label="Make">
                  <SegmentedControl
                    size="sm"
                    value={task}
                    onChange={setTask}
                    options={[{ value: "both", label: "CV + letter" }, { value: "cv", label: "CV only" }, { value: "letter", label: "Letter only" }]}
                  />
                </Field>
                <Field label="Start from" hint="Claude also sees all your portfolio projects and skills.">
                  {() => (
<div className="grid grid-cols-2 gap-2">
              {ROLES.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(key)}
                  aria-pressed={role === key}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                    role === key ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/15" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
                  )}
                </Field>
              </>
            )}

            {panel === "results" && result && (
              <>
                <SegmentedControl
                  size="sm"
                  value={resultView}
                  onChange={setResultView}
                  options={[
                    { value: "match", label: "Match" },
                    ...(result.cv ? [{ value: "cv", label: "Edit CV" }] : []),
                    ...(letter ? [{ value: "letter", label: "Edit letter" }] : []),
                  ]}
                />
                {resultView === "match" && (
              analysis && (
                <TabSection title="How well you match" icon={Check} description={result.model ? `${result.model} · ${result.usage?.output?.toLocaleString()} tokens written` : undefined}>
                  <div className="flex items-center gap-4">
                    <Score value={Math.max(0, Math.min(100, analysis.match_score))} />
                    <p className="text-xs leading-relaxed text-muted-foreground">An honest estimate from your real experience. Missing items are not added to your CV.</p>
                  </div>
                  {analysis.matched_keywords?.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-foreground">Covered</p>
                      <div className="flex flex-wrap gap-1">{analysis.matched_keywords.map((k) => <Badge key={k} tone="success">{k}</Badge>)}</div>
                    </div>
                  )}
                  {analysis.missing_keywords?.length > 0 && (
                    <div>
                      <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-foreground"><AlertTriangle className="h-3 w-3 text-warning" />Not in your experience</p>
                      <div className="flex flex-wrap gap-1">{analysis.missing_keywords.map((k) => <Badge key={k} tone="warning">{k}</Badge>)}</div>
                    </div>
                  )}
                  {analysis.changes?.length > 0 && (
                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                      {analysis.changes.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  )}
                </TabSection>
              )
                )}
                {resultView === "cv" && (
              result?.cv && (
                <TabSection title="Edit the tailored CV" description="Changes show in the preview." icon={FileText} collapsible defaultOpen={false}>
                  <Field label="Headline"><Input value={result.cv.title} onChange={(e) => editCv({ title: e.target.value })} /></Field>
                  <Field label="Profile"><Textarea rows={5} value={result.cv.profile} onChange={(e) => editCv({ profile: e.target.value })} /></Field>
                  {result.cv.experience.map((x, i) => (
                    <Field key={`x${i}`} label={`${x.role} · ${x.company}`}>
                      {() => <BulletEditor value={x.bullets.join("\n")} onChange={(v) => editList("experience", i, { bullets: v.split("\n") })} />}
                    </Field>
                  ))}
                  {result.cv.projects.map((p, i) => (
                    <Field key={`p${i}`} label={`Project · ${p.title}`}>
                      {() => <BulletEditor value={p.bullets.join("\n")} onChange={(v) => editList("projects", i, { bullets: v.split("\n") })} />}
                    </Field>
                  ))}
                  {result.cv.skills.map((sk, i) => (
                    <Field key={`s${i}`} label={sk.label}>
                      <Input value={sk.text} onChange={(e) => editList("skills", i, { text: e.target.value })} />
                    </Field>
                  ))}
                </TabSection>
              )
                )}
                {resultView === "letter" && (
              letter && (
                <TabSection title="Edit the cover letter" icon={Mail} collapsible defaultOpen={false}>
                  <Field label="Subject"><Input value={letter.subject} onChange={(e) => editLetter({ subject: e.target.value })} /></Field>
                  <Field label="Greeting"><Input value={letter.greeting} onChange={(e) => editLetter({ greeting: e.target.value })} /></Field>
                  {letter.paragraphs.map((p, i) => (
                    <Field key={i} label={`Paragraph ${i + 1}`}>
                      <Textarea rows={5} value={p} onChange={(e) => editLetter({ paragraphs: letter.paragraphs.map((q, j) => (j === i ? e.target.value : q)) })} />
                    </Field>
                  ))}
                  <Field label="Closing"><Input value={letter.closing} onChange={(e) => editLetter({ closing: e.target.value })} /></Field>
                </TabSection>
              )
                )}
              </>
            )}

            {panel === "settings" && (
              <>
                <SegmentedControl
                  size="sm"
                  value={settingsView}
                  onChange={setSettingsView}
                  options={[{ value: "model", label: "Model" }, { value: "cv", label: "CV" }, { value: "letter", label: "Letter" }, { value: "prompts", label: "Prompts" }]}
                />
                {settingsView === "model" && (
                  <>
                <Field label="Model">
                  <div className="grid gap-1.5">
                    {MODELS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setSetting("model", m.value)}
                        aria-pressed={settings.model === m.value}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                          settings.model === m.value ? "border-primary bg-accent ring-2 ring-primary/15" : "border-border hover:bg-muted",
                        )}
                      >
                        <span>
                          <span className="block text-sm font-medium text-foreground">{m.label}</span>
                          <span className="block text-xs text-muted-foreground">{m.hint}</span>
                        </span>
                        {settings.model === m.value && <Check className="h-4 w-4 text-primary" />}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Effort" hint="How hard Claude thinks before writing. Higher is better and slower.">
                  <SegmentedControl size="sm" value={settings.effort} onChange={(v) => setSetting("effort", v)} options={EFFORTS} />
                </Field>
                <Field label="Max output" hint="Upper limit on tokens, thinking included. Raise it if a run gets cut off.">
                  {(id) => (
                    <Select id={id} value={settings.maxTokens} onChange={(e) => setSetting("maxTokens", Number(e.target.value))}>
                      {[8000, 16000, 32000, 64000].map((n) => <option key={n} value={n}>{n.toLocaleString()} tokens</option>)}
                    </Select>
                  )}
                </Field>
                <button type="button" onClick={() => { setSettings(DEFAULT_SETTINGS); setSystemPrompt(DEFAULT_SYSTEM_PROMPT); setCustomInstructions(null); }} className="text-xs text-muted-foreground hover:text-foreground">
                  Reset all AI settings
                </button>
                  </>
                )}
                {settingsView === "cv" && (
                  <>
                <Field label="Tone"><Chips options={CV_TONES} value={settings.cvTone} onChange={(v) => setSetting("cvTone", v)} /></Field>
                <Field label="How much to rewrite" hint={REWRITE_LEVELS.find((r) => r.value === settings.rewrite)?.hint}>
                  <SegmentedControl size="sm" value={settings.rewrite} onChange={(v) => setSetting("rewrite", v)} options={REWRITE_LEVELS.map(({ value, label }) => ({ value, label }))} />
                </Field>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Length">
                    {(id) => (
                      <Select id={id} value={settings.pages} onChange={(e) => setSetting("pages", e.target.value)}>
                        <option value="one">1 page</option>
                        <option value="two">2 pages</option>
                      </Select>
                    )}
                  </Field>
                  <Field label="Bullets / role">
                    {(id) => (
                      <Select id={id} value={settings.bulletsPerRole} onChange={(e) => setSetting("bulletsPerRole", Number(e.target.value))}>
                        {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                      </Select>
                    )}
                  </Field>
                  <Field label="Projects">
                    {(id) => (
                      <Select id={id} value={settings.maxProjects} onChange={(e) => setSetting("maxProjects", Number(e.target.value))}>
                        {[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                      </Select>
                    )}
                  </Field>
                </div>
                <Field label="Spelling"><Chips options={[["US", "American"], ["UK", "British"]]} value={settings.spelling} onChange={(v) => setSetting("spelling", v)} /></Field>
                <Field label="Make sure these stand out" optional>
                  <Input value={settings.focus} onChange={(e) => setSetting("focus", e.target.value)} placeholder="e.g. Next.js performance work, team leadership" />
                </Field>
                <div className="divide-y divide-border">
                  <Switch className="py-2.5" checked={settings.strict} onChange={(v) => setSetting("strict", v)} label="Strict: no new skills or numbers" description="Claude never adds anything your facts don't show." />
                  <Switch className="py-2.5" checked={settings.keepTitles} onChange={(v) => setSetting("keepTitles", v)} label="Keep job titles exactly" />
                </div>
          <TabSection title="Sections" icon={Settings2}>
            <div className="-my-1 divide-y divide-border">
              {SECTIONS.map(([key, label]) => (
                <Switch key={key} className="py-2.5" label={label} checked={sections[key] !== false} onChange={(v) => setSections((s) => ({ ...s, [key]: v }))} />
              ))}
            </div>
          </TabSection>
                  </>
                )}
                {settingsView === "letter" && (
                  <>
                <Field label="Tone"><Chips options={LETTER_TONES} value={settings.letterTone} onChange={(v) => setSetting("letterTone", v)} /></Field>
                <Field label="Length" hint={`About ${settings.letterWords} words`}>
                  {(id) => (
                    <input id={id} type="range" min={150} max={500} step={25} value={settings.letterWords} onChange={(e) => setSetting("letterWords", Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" />
                  )}
                </Field>
                <Field label="Hiring manager" optional>
                  <Input value={settings.hiringManager} onChange={(e) => setSetting("hiringManager", e.target.value)} placeholder="e.g. Ms. Sharma" />
                </Field>
                <Field label="Why you want this job" optional hint="In your own words. Claude weaves it in.">
                  <Textarea rows={3} value={settings.motivation} onChange={(e) => setSetting("motivation", e.target.value)} placeholder="I've used their product for years…" />
                </Field>
                <Switch checked={settings.callToAction} onChange={(v) => setSetting("callToAction", v)} label="End with a call to action" />
                  </>
                )}
                {settingsView === "prompts" && (
                  <>
                <Field label="Anything else" optional>
                  <Textarea rows={3} value={settings.extra} onChange={(e) => setSetting("extra", e.target.value)} placeholder="e.g. Mention I can relocate to Berlin." />
                </Field>
                <details open className="group rounded-lg border border-border">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-sm font-medium text-foreground">
                    Advanced: edit the prompts
                    <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="space-y-4 border-t border-border p-3">
                    <Field
                      label="System prompt"
                      hint="Who Claude is and the rules it never breaks."
                      action={systemPrompt !== DEFAULT_SYSTEM_PROMPT && (
                        <button type="button" onClick={() => setSystemPrompt(DEFAULT_SYSTEM_PROMPT)} className="inline-flex items-center gap-1 text-xs text-primary hover:underline"><RotateCcw className="h-3 w-3" />Reset</button>
                      )}
                    >
                      <Textarea rows={10} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} className="font-mono text-[11.5px] leading-relaxed" />
                    </Field>
                    <Field
                      label="Instructions"
                      hint={customInstructions === null ? "Built from the settings above. Edit to take over." : "Your own version. The settings above no longer change it."}
                      action={customInstructions !== null && (
                        <button type="button" onClick={() => setCustomInstructions(null)} className="inline-flex items-center gap-1 text-xs text-primary hover:underline"><RotateCcw className="h-3 w-3" />Use settings</button>
                      )}
                    >
                      <Textarea rows={14} value={instructions} onChange={(e) => setCustomInstructions(e.target.value)} className="font-mono text-[11.5px] leading-relaxed" />
                    </Field>
                  </div>
                </details>
                  </>
                )}
              </>
            )}

            {panel === "history" && (history.length ? (
<ul className="-mx-1 space-y-0.5">
                {history.map((e) => (
                  <li key={e.id} className="group flex items-center gap-2 rounded-lg px-1 hover:bg-muted/60">
                    <button type="button" onClick={() => restore(e)} className="min-w-0 flex-1 py-2 text-left">
                      <span className="block truncate text-sm font-medium text-foreground">{e.job.role || "Untitled role"}{e.job.company ? ` · ${e.job.company}` : ""}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />{new Date(e.at).toLocaleString()} · match {e.result.analysis?.match_score ?? "–"}</span>
                    </button>
                    <button type="button" onClick={() => removeHistory(e.id)} aria-label="Remove" className="rounded-md p-1.5 text-muted-foreground opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 focus:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">Your tailored applications will be saved here, in this browser.</p>
            ))}
          </div>

          {/* Always in reach, whichever tab is open. */}
          <div className="space-y-2 border-t border-border bg-card p-4">
                {running ? (
                  <div className="rounded-xl border border-primary/25 bg-accent/60 p-3.5">
                    <div className="flex items-center gap-3">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="font-medium text-foreground">{PROGRESS_TEXT[running.phase] || "Working…"}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {running.chars > 0 ? `${Math.round(running.chars / 5)} words so far · ` : ""}{elapsed}s · usually 30–90s
                        </p>
                      </div>
                      <Button size="sm" variant="secondary" icon={Square} onClick={stop}>Stop</Button>
                    </div>
                  </div>
                ) : (
                  <Button size="lg" icon={Sparkles} className="w-full" onClick={generate}>
                    {result ? "Tailor again" : task === "letter" ? "Write cover letter" : "Tailor with Claude"}
                  </Button>
                )}
                <p className="text-center text-[11px] text-muted-foreground">
                  {MODELS.find((m) => m.value === settings.model)?.label} · {EFFORTS.find((e) => e.value === settings.effort)?.label} effort · starts from “{ROLES.find(([k]) => k === role)?.[1]}”
                </p>
          </div>
        </Card>
        )}

        {/* ------------------------------ preview ------------------------------ */}
        <Card className="flex min-w-0 flex-1 flex-col overflow-hidden lg:h-full">
          <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
            {letter ? (
              <SegmentedControl size="sm" value={showing} onChange={setView} options={[{ value: "cv", label: "CV", icon: FileText }, { value: "letter", label: "Cover letter", icon: Mail }]} />
            ) : (
              <span className="text-sm font-medium text-foreground">Preview</span>
            )}
            <span className="truncate text-xs text-muted-foreground">
              {tailored ? <Badge tone="primary"><Sparkles className="h-3 w-3" />Tailored{job.company ? ` for ${job.company}` : ""}</Badge> : cv.fileName}
            </span>
          </div>
          <div className="flex min-h-[640px] flex-1 items-center justify-center bg-muted/50">
            {fontState === "ready" ? (
              <PDFViewer key={showing} width="100%" height="100%" style={{ border: "none" }}>
                {showing === "letter" && previewLetter ? <CoverLetterPdfDocument cv={previewCv} letter={previewLetter} job={job} /> : <CVPdfDocument cv={previewCv} sections={sections} />}
              </PDFViewer>
            ) : fontState === "error" ? (
              <p className="px-6 text-center text-sm text-destructive">Could not load fonts from /fonts. Check public/fonts is deployed.</p>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Preparing preview…</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
