import React, { useMemo, useState } from "react";
import { Braces, Briefcase, CalendarRange, GraduationCap, Info, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge, Button, Field, Input, PageHeader, EmptyState, Skeleton, IconAction, SegmentedControl,
  Select, Switch, BulletEditor, JsonAssistant, useToast,
} from "./adminUI";
import EditorShell, { EditorSection, useDraft } from "./EditorShell";
import { parseRange } from "../mvp/Experience";
import { cn } from "../../lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 40 }, (_, i) => String(THIS_YEAR + 1 - i));

const EMPTY = { year: "", title: "", company: "", description: "", type: "work" };
const TEMPLATE = { year: "Jan 2025 - Sep 2025", title: "Senior Engineer", company: "Acme Corp", description: "Led…\nShipped…", type: "work" };

const TYPES = {
  work: { label: "Work", icon: Briefcase, tone: "primary" },
  education: { label: "Education", icon: GraduationCap, tone: "success" },
};

/** "Jan 2024 - Present" ⇄ { startMonth, startYear, endMonth, endYear, current }. */
function splitDates(text = "") {
  const [from = "", to = ""] = text.split(/\s+[-–—]\s+/);
  const [sm, sy] = from.trim().split(/\s+/);
  const [em, ey] = to.trim().split(/\s+/);
  const month = (m) => MONTHS.find((x) => m && x.toLowerCase() === m.slice(0, 3).toLowerCase()) || "";
  return {
    startMonth: month(sm), startYear: /^\d{4}$/.test(sy || "") ? sy : "",
    endMonth: month(em), endYear: /^\d{4}$/.test(ey || "") ? ey : "",
    current: /present|now/i.test(to),
  };
}
const joinDates = (d) => {
  const start = [d.startMonth, d.startYear].filter(Boolean).join(" ");
  const end = d.current ? "Present" : [d.endMonth, d.endYear].filter(Boolean).join(" ");
  return end ? `${start} - ${end}` : start;
};

function DateRangeInput({ value, onChange }) {
  const parsed = splitDates(value);
  const structured = !value || parseRange(value) !== null;
  const [custom, setCustom] = useState(!structured);
  const update = (patch) => onChange(joinDates({ ...parsed, ...patch }));

  if (custom) {
    return (
      <div className="space-y-2">
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Jan 2024 - Present" />
        <p className="text-xs text-muted-foreground">
          Use the format “Mon YYYY - Mon YYYY” so the site can place it on the timeline.{" "}
          <button type="button" className="font-medium text-primary hover:underline" onClick={() => setCustom(false)}>Use date pickers</button>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">Start</p>
          <div className="grid grid-cols-2 gap-2">
            <Select aria-label="Start month" value={parsed.startMonth} onChange={(e) => update({ startMonth: e.target.value })}>
              <option value="">Month</option>
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
            <Select aria-label="Start year" value={parsed.startYear} onChange={(e) => update({ startYear: e.target.value })}>
              <option value="">Year</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">End</p>
          <div className={cn("grid grid-cols-2 gap-2", parsed.current && "opacity-50")}>
            <Select aria-label="End month" disabled={parsed.current} value={parsed.endMonth} onChange={(e) => update({ endMonth: e.target.value })}>
              <option value="">Month</option>
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
            <Select aria-label="End year" disabled={parsed.current} value={parsed.endYear} onChange={(e) => update({ endYear: e.target.value })}>
              <option value="">Year</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Switch checked={parsed.current} onChange={(v) => update({ current: v })} label="I'm currently here" />
        <button type="button" className="text-xs font-medium text-muted-foreground hover:text-foreground" onClick={() => setCustom(true)}>Type it instead</button>
      </div>
      {value && <p className="text-xs text-muted-foreground">Shown as <span className="font-medium text-foreground">{value}</span></p>}
    </div>
  );
}

export default function TimelineTab({ rows, loading, api }) {
  const toast = useToast();
  const [editor, setEditor] = useState({ open: false, id: null });
  const { draft, set, setDraft, reset, dirty } = useDraft(EMPTY);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  // The site orders entries by their dates, so the admin does too (newest first).
  const sorted = useMemo(
    () => [...rows].sort((a, b) => (parseRange(b.year)?.[0] ?? 0) - (parseRange(a.year)?.[0] ?? 0)),
    [rows],
  );
  const visible = filter === "all" ? sorted : sorted.filter((t) => (t.type || "work") === filter);
  const count = (type) => rows.filter((t) => (t.type || "work") === type).length;

  const openEditor = (row, initial) => {
    reset(row ? { year: row.year || "", title: row.title || "", company: row.company || "", description: row.description || "", type: row.type || "work" } : EMPTY);
    if (initial) setDraft(initial);
    setEditor({ open: true, id: row?.id || null });
  };
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.year.trim()) return toast("A title and dates are required.", "warning");
    setSaving(true);
    const payload = {
      year: draft.year.trim(), title: draft.title.trim(), company: draft.company.trim(), type: draft.type,
      description: draft.description.split("\n").map((l) => l.trim()).filter(Boolean).join("\n"),
    };
    if (!editor.id) payload.display_order = rows.length;
    const ok = await api.save(editor.id, payload);
    setSaving(false);
    if (ok) { toast(editor.id ? "Entry updated" : "Entry added"); closeEditor(); }
  };

  const preview = useMemo(() => {
    if (!editor.open) return null;
    const row = { id: editor.id || "draft", ...draft, title: draft.title || "Job title" };
    const timeline = editor.id ? rows.map((r) => (r.id === editor.id ? row : r)) : [...rows, row];
    return { section: "timeline", data: { timeline }, itemData: row.type === "work" ? { timeline: [row] } : undefined };
  }, [editor, draft, rows]);

  const isEdu = draft.type === "education";

  return (
    <div>
      <PageHeader
        title="Experience"
        description="Your roles and education. Entries are ordered by their dates automatically."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={() => openEditor(null)}>New entry</Button>
          </>
        }
      >
        {rows.length > 0 && (
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: rows.length },
              { value: "work", label: "Work", count: count("work") },
              { value: "education", label: "Education", count: count("education") },
            ]}
          />
        )}
      </PageHeader>

      {loading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={Briefcase} title="No entries yet" description="Add your roles and education to build your timeline." action={<Button icon={Plus} onClick={() => openEditor(null)}>New entry</Button>} />
      ) : (
        <ol className="relative space-y-2">
          {visible.map((item) => {
            const t = TYPES[item.type] || TYPES.work;
            const bullets = (item.description || "").split("\n").filter(Boolean);
            const badDate = !parseRange(item.year);
            return (
              <li key={item.id} className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-soft transition-colors hover:border-muted-foreground/25">
                <button type="button" onClick={() => openEditor(item)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <t.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[15px] font-semibold text-foreground">{item.title}</p>
                      <Badge tone={t.tone}>{t.label}</Badge>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {item.company}
                      {item.company && " · "}
                      <span className={cn(badDate && "text-warning")} title={badDate ? "The site can't read this date" : undefined}>{item.year}</span>
                    </p>
                  </div>
                  {bullets.length > 0 && <span className="hidden text-xs text-muted-foreground md:inline">{bullets.length} point{bullets.length > 1 ? "s" : ""}</span>}
                </button>
                <div className="flex flex-shrink-0 items-center gap-0.5">
                  <IconAction icon={Pencil} label="Edit" onClick={() => openEditor(item)} />
                  <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => api.remove(item.id, item.title)} />
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <EditorShell
        open={editor.open}
        title={editor.id ? draft.title || "Entry" : "New timeline entry"}
        subtitle={editor.id ? `Editing ${isEdu ? "education" : "role"}` : "Add a role or a qualification"}
        dirty={dirty}
        saving={saving}
        onClose={closeEditor}
        onSubmit={submit}
        saveLabel={editor.id ? "Save changes" : "Add entry"}
        preview={preview}
      >
        <div className="space-y-5">
          <EditorSection title="Role">
            <Field label="Type">
              {() => (
                <SegmentedControl
                  value={draft.type}
                  onChange={(v) => set("type", v)}
                  options={[{ value: "work", label: "Work", icon: Briefcase }, { value: "education", label: "Education", icon: GraduationCap }]}
                />
              )}
            </Field>
            {isEdu && (
              <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/50 px-3.5 py-3 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0" />
                The public Experience section shows work entries only. Education is used in your CV.
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={isEdu ? "Qualification" : "Job title"} required>
                <Input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder={isEdu ? "BSc Computer Science" : "Software Engineer"} autoFocus={!editor.id} />
              </Field>
              <Field label={isEdu ? "Institution" : "Company"}>
                <Input value={draft.company} onChange={(e) => set("company", e.target.value)} placeholder={isEdu ? "Tribhuvan University" : "Acme Corporation"} />
              </Field>
            </div>
          </EditorSection>

          <EditorSection title="Dates" aside={<CalendarRange className="h-4 w-4 text-muted-foreground" />}>
            <DateRangeInput key={`${editor.id}-${editor.open}`} value={draft.year} onChange={(v) => set("year", v)} />
          </EditorSection>

          <EditorSection title={isEdu ? "Highlights" : "What you did"} description="One point per line. Lead with a verb and a result.">
            <BulletEditor value={draft.description} onChange={(v) => set("description", v)} placeholder={isEdu ? "Graduated with distinction…" : "Led the migration to…"} />
          </EditorSection>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import timeline entry"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setJsonOpen(false);
          openEditor(null, { year: p.year || "", title: p.title || "", company: p.company || "", description: p.description || "", type: p.type === "education" ? "education" : "work" });
          toast("Draft ready — review it, then save.", "info");
        }}
      />
    </div>
  );
}
