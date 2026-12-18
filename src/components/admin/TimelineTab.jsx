import React, { useMemo, useState } from "react";
import { Braces, Briefcase, GraduationCap, Plus } from "lucide-react";
import {
  Button, Card, Field, Input, PageHeader, Sheet, EmptyState, Skeleton, Badge, SegmentedControl,
  EditBtn, DeleteBtn, BulletEditor, FormSection, JsonAssistant, useToast,
} from "./adminUI";
import { cn } from "../../lib/utils";

const TEMPLATE = { year: "Jan 2025 - Sept 2025", title: "Senior Engineer", company: "Acme Corp", description: "Role details...", type: "work", display_order: 0 };

const TYPES = {
  work: { label: "Work", icon: Briefcase, tone: "primary", dot: "bg-primary" },
  education: { label: "Education", icon: GraduationCap, tone: "success", dot: "bg-success" },
};

export default function TimelineTab({
  timeline, loading, timelineForm, setTimelineForm, emptyForm,
  editingTimelineId, setEditingTimelineId, saveSimple, deleteSimple, saving,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const set = (key, value) => setTimelineForm((f) => ({ ...f, [key]: value }));

  const reset = () => { setEditingTimelineId(null); setTimelineForm(emptyForm); };
  const openNew = () => { reset(); setOpen(true); };
  const openEdit = (item) => {
    setEditingTimelineId(item.id);
    setTimelineForm({ year: item.year || "", title: item.title || "", company: item.company || "", description: item.description || "", type: item.type || "work", display_order: item.display_order || 0 });
    setOpen(true);
  };
  const close = () => { setOpen(false); reset(); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await saveSimple("timeline", editingTimelineId, {
        year: timelineForm.year, title: timelineForm.title, company: timelineForm.company,
        description: timelineForm.description, type: timelineForm.type,
        display_order: Number(timelineForm.display_order) || 0,
      }, reset);
      setOpen(false);
    } catch { /* toast shown by mutation */ }
  };

  const visible = useMemo(() => (filter === "all" ? timeline : timeline.filter((t) => (t.type || "work") === filter)), [timeline, filter]);
  const count = (type) => timeline.filter((t) => (t.type || "work") === type).length;

  return (
    <div>
      <PageHeader
        title="Experience"
        description="Your work history and education, shown as a timeline."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={openNew}>New entry</Button>
          </>
        }
      >
        {timeline.length > 0 && (
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: timeline.length },
              { value: "work", label: "Work", count: count("work") },
              { value: "education", label: "Education", count: count("education") },
            ]}
          />
        )}
      </PageHeader>

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}</div>
      ) : timeline.length === 0 ? (
        <EmptyState icon={Briefcase} title="No entries yet" description="Add your roles and education to build your timeline." action={<Button icon={Plus} onClick={openNew}>New entry</Button>} />
      ) : (
        <ol className="relative space-y-3 before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-px before:bg-border sm:before:left-[23px]">
          {visible.map((item) => {
            const t = TYPES[item.type] || TYPES.work;
            const bullets = (item.description || "").split("\n").filter(Boolean);
            return (
              <li key={item.id} className="relative flex gap-3 sm:gap-4">
                <div className={cn("relative z-10 mt-4 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-full border-4 border-background bg-card shadow-soft")}>
                  <t.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <Card className="group flex-1 min-w-0 p-4 sm:p-5 transition-shadow hover:shadow-pop">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={t.tone}>{t.label}</Badge>
                        <span className="text-xs font-medium text-muted-foreground">{item.year}</span>
                      </div>
                      <h3 className="mt-2 text-[15px] font-semibold text-foreground">{item.title}</h3>
                      {item.company && <p className="text-sm text-muted-foreground">{item.company}</p>}
                    </div>
                    <div className="flex gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                      <EditBtn onClick={() => openEdit(item)} />
                      <DeleteBtn onClick={() => deleteSimple("timeline", item.id)} />
                    </div>
                  </div>
                  {bullets.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {bullets.slice(0, 3).map((b, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                          <span className={cn("mt-2 h-1 w-1 flex-shrink-0 rounded-full", t.dot)} />
                          <span className="line-clamp-1">{b}</span>
                        </li>
                      ))}
                      {bullets.length > 3 && <li className="pl-3 text-xs text-muted-foreground">+{bullets.length - 3} more</li>}
                    </ul>
                  )}
                </Card>
              </li>
            );
          })}
        </ol>
      )}

      <Sheet
        open={open}
        onClose={close}
        as="form"
        onSubmit={submit}
        width="max-w-2xl"
        title={editingTimelineId ? "Edit entry" : "New timeline entry"}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingTimelineId ? "Save changes" : "Add entry"}</Button>
          </>
        }
      >
        <div className="space-y-8">
          <FormSection>
            <Field label="Type">
              {() => (
                <SegmentedControl
                  value={timelineForm.type}
                  onChange={(v) => set("type", v)}
                  options={[
                    { value: "work", label: "Work", icon: Briefcase },
                    { value: "education", label: "Education", icon: GraduationCap },
                  ]}
                />
              )}
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={timelineForm.type === "education" ? "Qualification" : "Job title"} required>
                <Input value={timelineForm.title} onChange={(e) => set("title", e.target.value)} placeholder={timelineForm.type === "education" ? "BSc Computer Science" : "Software Engineer"} required />
              </Field>
              <Field label={timelineForm.type === "education" ? "Institution" : "Company"}>
                <Input value={timelineForm.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme Corporation" />
              </Field>
              <Field label="Dates" required hint="Free text, e.g. “Jan 2024 – Present”.">
                <Input value={timelineForm.year} onChange={(e) => set("year", e.target.value)} placeholder="2024 – Present" required />
              </Field>
              <Field label="Display order" hint="Lower numbers appear first.">
                <Input type="number" value={timelineForm.display_order} onChange={(e) => set("display_order", e.target.value)} />
              </Field>
            </div>
          </FormSection>
          <FormSection title="Responsibilities & achievements" description="One point per line. Start with a strong verb.">
            <BulletEditor value={timelineForm.description} onChange={(v) => set("description", v)} placeholder="Led the migration to…" />
          </FormSection>
        </div>
      </Sheet>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import timeline entry"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          reset();
          setTimelineForm({ year: p.year || "", title: p.title || "", company: p.company || "", description: p.description || "", type: p.type || "work", display_order: p.display_order !== undefined ? Number(p.display_order) : 0 });
          setJsonOpen(false);
          setOpen(true);
          toast("Loaded — review, then save.", "info");
        }}
      />
    </div>
  );
}
