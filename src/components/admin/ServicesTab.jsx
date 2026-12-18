import React, { useMemo, useState } from "react";
import { Braces, ChevronDown, Pencil, Plus, Trash2, Wrench } from "lucide-react";
import {
  Code, Palette, Zap, Globe, Smartphone, Server, Database, LayoutTemplate, Search,
  ShieldCheck, Rocket, PenTool, Cloud, Gauge, Sparkles, Boxes,
} from "lucide-react";
import {
  Button, Field, Input, Textarea, PageHeader, EmptyState, Skeleton, IconAction,
  SortableList, JsonAssistant, useToast,
} from "./adminUI";
import EditorShell, { EditorSection, WordingNotice, useDraft } from "./EditorShell";
import { reword } from "../../lib/copy";
import { cn } from "../../lib/utils";

export const SERVICE_ICONS = {
  Code, Palette, Zap, Globe, Smartphone, Server, Database, LayoutTemplate, Search,
  ShieldCheck, Rocket, PenTool, Cloud, Gauge, Sparkles, Boxes,
};

const EMPTY = { title: "", description: "", icon: "Code" };
const TEMPLATE = { title: "Performance Optimization", description: "Speed fixes, core web vitals, SEO audits.", icon: "Zap" };

export default function ServicesTab({ rows, loading, api }) {
  const toast = useToast();
  const [editor, setEditor] = useState({ open: false, id: null });
  const { draft, set, setDraft, reset, dirty } = useDraft(EMPTY);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const openEditor = (row, initial) => {
    reset(row ? { title: row.title || "", description: row.description || "", icon: row.icon || "Code" } : EMPTY);
    if (initial) setDraft(initial);
    setMoreOpen(false);
    setEditor({ open: true, id: row?.id || null });
  };
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return toast("Give the service a name first.", "warning");
    setSaving(true);
    const payload = { title: draft.title.trim(), description: draft.description.trim(), icon: draft.icon || "Code" };
    if (!editor.id) payload.display_order = rows.reduce((m, r) => Math.max(m, r.display_order ?? 0), -1) + 1;
    const ok = await api.save(editor.id, payload);
    setSaving(false);
    if (ok) { toast(editor.id ? "Service updated" : "Service added"); closeEditor(); }
  };

  const preview = useMemo(() => {
    if (!editor.open) return null;
    const row = { id: editor.id || "draft", ...draft, title: draft.title || "New service" };
    const services = editor.id ? rows.map((r) => (r.id === editor.id ? { ...r, ...row } : r)) : [...rows, row];
    return { section: "services", data: { services }, itemData: { services: [row] } };
  }, [editor, draft, rows]);

  const descLen = draft.description.length;

  return (
    <div>
      <PageHeader
        title="Services"
        description="What clients can hire you for. Drag to set the order."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={() => openEditor(null)}>New service</Button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={Wrench} title="No services yet" description="List what you offer so clients know how you can help." action={<Button icon={Plus} onClick={() => openEditor(null)}>New service</Button>} />
      ) : (
        <SortableList
          items={rows}
          onReorder={api.reorder}
          renderItem={(item, handle) => {
            const Icon = SERVICE_ICONS[item.icon] || Wrench;
            return (
              <div className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 pr-3 shadow-soft transition-colors hover:border-muted-foreground/25">
                {handle}
                <button type="button" onClick={() => openEditor(item)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-foreground">{item.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </button>
                <div className="flex flex-shrink-0 items-center gap-0.5">
                  <IconAction icon={Pencil} label="Edit" onClick={() => openEditor(item)} />
                  <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => api.remove(item.id, item.title)} />
                </div>
              </div>
            );
          }}
        />
      )}

      <EditorShell
        open={editor.open}
        title={editor.id ? draft.title || "Untitled service" : "New service"}
        subtitle={editor.id ? "Editing service" : "Add something you offer"}
        dirty={dirty}
        saving={saving}
        onClose={closeEditor}
        onSubmit={submit}
        saveLabel={editor.id ? "Save changes" : "Add service"}
        preview={preview}
        width="max-w-2xl"
      >
        <div className="space-y-5">
          <EditorSection title="Service">
            <Field label="Name" required hint="Short and plain, e.g. “Web apps” or “Performance tuning”.">
              <Input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Web Development" className="h-11 text-base font-medium" required autoFocus={!editor.id} />
            </Field>
            <Field label="Description" hint={<span className={cn(descLen > 260 && "text-warning")}>{descLen} characters · around 120–220 reads best on the card.</span>}>
              {(id) => (
                <div className="space-y-2">
                  <Textarea id={id} value={draft.description} onChange={(e) => set("description", e.target.value)} rows={5} placeholder="What's included, who it's for, and the result they get…" />
                  <WordingNotice value={draft.description} shown={reword(draft.description)} onUse={(v) => set("description", v)}>
                    This is older text, so your site shows a rewritten version instead:
                  </WordingNotice>
                </div>
              )}
            </Field>
          </EditorSection>

          <section className="rounded-xl border border-border bg-card shadow-soft">
            <button type="button" onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} className="flex w-full items-center justify-between px-5 py-4 text-left sm:px-6">
              <span>
                <span className="block text-sm font-semibold text-foreground">Icon</span>
                <span className="block text-xs text-muted-foreground">Used here in the admin to tell services apart.</span>
              </span>
              <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", moreOpen && "rotate-180")} />
            </button>
            {moreOpen && (
              <div className="grid grid-cols-8 gap-2 px-5 pb-5 sm:px-6" role="radiogroup" aria-label="Icon">
                {Object.entries(SERVICE_ICONS).map(([name, Icon]) => (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={draft.icon === name}
                    aria-label={name}
                    title={name}
                    onClick={() => set("icon", name)}
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-lg border transition-colors",
                      draft.icon === name ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/20" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import service"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setJsonOpen(false);
          openEditor(null, { title: p.title || "", description: p.description || "", icon: p.icon || "Code" });
          toast("Draft ready — review it, then save.", "info");
        }}
      />
    </div>
  );
}
