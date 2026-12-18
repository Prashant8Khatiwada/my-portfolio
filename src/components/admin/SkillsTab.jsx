import React, { useMemo, useState } from "react";
import { Braces, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge, Button, Card, Field, Input, Textarea, PageHeader, EmptyState, Skeleton, SearchInput,
  IconAction, SortableList, JsonAssistant, useToast,
} from "./adminUI";
import EditorShell, { EditorSection, useDraft } from "./EditorShell";
import { cn } from "../../lib/utils";

const EMPTY = { name: "", category: "", proficiency: 80, description: "" };
const TEMPLATE = { name: "TypeScript", category: "Languages", proficiency: 90, description: "..." };
const UNCATEGORISED = "Uncategorised";

const level = (p) => (p >= 85 ? "Expert" : p >= 65 ? "Advanced" : p >= 40 ? "Intermediate" : "Learning");

/** One-line "type a name and press Enter" adder at the foot of a category. */
function QuickAdd({ category, onAdd }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const value = name.trim();
    if (!value || busy) return;
    setBusy(true);
    const ok = await onAdd(value, category);
    setBusy(false);
    if (ok) setName("");
  };
  return (
    <div className="flex items-center gap-2 border-t border-border px-4 py-2.5">
      <Plus className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
        placeholder={`Add to ${category}… (press Enter)`}
        aria-label={`Add a skill to ${category}`}
        disabled={busy}
        className="h-8 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 outline-none"
      />
      {name.trim() && <Button size="sm" variant="soft" onClick={submit} loading={busy}>Add</Button>}
    </div>
  );
}

export default function SkillsTab({ rows, loading, api, projects = [] }) {
  const toast = useToast();
  const [editor, setEditor] = useState({ open: false, id: null });
  const { draft, set, setDraft, reset, dirty } = useDraft(EMPTY);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [query, setQuery] = useState("");

  const categories = useMemo(() => [...new Set(rows.map((s) => s.category).filter(Boolean))], [rows]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map();
    rows
      .filter((s) => !q || `${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q))
      .forEach((s) => {
        const key = s.category || UNCATEGORISED;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(s);
      });
    return [...map.entries()];
  }, [rows, query]);

  const nextOrder = () => rows.reduce((m, r) => Math.max(m, r.display_order ?? 0), -1) + 1;

  const openEditor = (row, initial) => {
    reset(row ? { name: row.name || "", category: row.category || "", proficiency: row.proficiency ?? 80, description: row.description || "" } : EMPTY);
    if (initial) setDraft(initial);
    setEditor({ open: true, id: row?.id || null });
  };
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));

  const quickAdd = async (name, category) => {
    const ok = await api.save(null, { name, category: category === UNCATEGORISED ? "" : category, proficiency: 80, description: "", display_order: nextOrder() });
    if (ok) toast(`${name} added`);
    return ok;
  };

  // Re-ordering inside one category keeps every other skill where it was.
  const reorderWithin = (category, ids) => {
    const order = groups.flatMap(([cat, items]) => (cat === category ? ids : items.map((i) => i.id)));
    api.reorder(order);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return toast("Give the skill a name first.", "warning");
    setSaving(true);
    const payload = { name: draft.name.trim(), category: draft.category.trim(), proficiency: Number(draft.proficiency) || 0, description: draft.description.trim() };
    if (!editor.id) payload.display_order = nextOrder();
    const ok = await api.save(editor.id, payload);
    setSaving(false);
    if (ok) { toast(editor.id ? "Skill updated" : "Skill added"); closeEditor(); }
  };

  const preview = useMemo(() => {
    if (!editor.open) return null;
    const row = { id: editor.id || "draft", ...draft, name: draft.name || "New skill", proficiency: Number(draft.proficiency) || 0 };
    const skills = editor.id ? rows.map((r) => (r.id === editor.id ? row : r)) : [...rows, row];
    return { section: "skills", data: { skills, projects: projects.filter((p) => p.active !== false) } };
  }, [editor, draft, rows, projects]);

  const prof = Number(draft.proficiency) || 0;

  return (
    <div>
      <PageHeader
        title="Skills"
        description="Grouped by category. Type a name at the bottom of a group to add it, drag to reorder."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={() => openEditor(null)}>New skill</Button>
          </>
        }
      >
        {rows.length > 0 && <SearchInput value={query} onChange={setQuery} placeholder="Search skills…" className="sm:w-72" />}
      </PageHeader>

      {loading ? (
        <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-56 w-full rounded-xl" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={Layers} title="No skills yet" description="Add the technologies you work with." action={<Button icon={Plus} onClick={() => openEditor(null)}>New skill</Button>} />
      ) : groups.length === 0 ? (
        <EmptyState icon={Layers} title="No matching skills" description="Try a different search." />
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {groups.map(([category, items]) => (
            <Card key={category} className="flex flex-col overflow-hidden">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <h3 className="text-sm font-semibold text-foreground">{category}</h3>
                <Badge>{items.length}</Badge>
              </div>
              <div className="flex-1 p-2">
                <SortableList
                  items={items}
                  disabled={!!query.trim()}
                  onReorder={(ids) => reorderWithin(category, ids)}
                  className="space-y-1"
                  renderItem={(item, handle) => (
                    <div className="group flex items-center gap-2 rounded-lg bg-card px-1.5 py-1.5 transition-colors hover:bg-muted/60">
                      {handle}
                      <button type="button" onClick={() => openEditor(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                          {item.description && <p className="truncate text-xs text-muted-foreground">{item.description}</p>}
                        </div>
                        <div className="hidden w-32 items-center gap-2 sm:flex" title={`${item.proficiency}% · ${level(item.proficiency)}`}>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${item.proficiency}%` }} />
                          </div>
                          <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">{item.proficiency}%</span>
                        </div>
                      </button>
                      <div className="flex flex-shrink-0 items-center lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
                        <IconAction icon={Pencil} label="Edit" onClick={() => openEditor(item)} />
                        <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => api.remove(item.id, item.name)} />
                      </div>
                    </div>
                  )}
                />
              </div>
              {!query.trim() && <QuickAdd category={category} onAdd={quickAdd} />}
            </Card>
          ))}
        </div>
      )}

      <EditorShell
        open={editor.open}
        title={editor.id ? draft.name || "Skill" : "New skill"}
        subtitle={editor.id ? "Editing skill" : "Add a technology or tool"}
        dirty={dirty}
        saving={saving}
        onClose={closeEditor}
        onSubmit={submit}
        saveLabel={editor.id ? "Save changes" : "Add skill"}
        preview={preview}
        width="max-w-2xl"
      >
        <div className="space-y-5">
          <EditorSection title="Skill">
            <Field label="Name" required>
              <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="React" className="h-11 text-base font-medium" autoFocus={!editor.id} />
            </Field>
            <Field label="Category" hint="Pick one, or type a new category name.">
              {(id) => (
                <div className="space-y-2.5">
                  {categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => set("category", c)}
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                            draft.category === c ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                  <Input id={id} value={draft.category} onChange={(e) => set("category", e.target.value)} placeholder="Frontend" />
                </div>
              )}
            </Field>
          </EditorSection>

          <EditorSection title="Proficiency">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="font-display text-4xl font-semibold tabular-nums text-foreground">{prof}%</span>
                <Badge tone="primary">{level(prof)}</Badge>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={prof}
                onChange={(e) => set("proficiency", Number(e.target.value))}
                aria-label="Proficiency"
                className="mt-4 w-full cursor-pointer accent-[hsl(var(--primary))]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                <span>Learning</span><span>Intermediate</span><span>Advanced</span><span>Expert</span>
              </div>
            </div>
          </EditorSection>

          <EditorSection title="Details" description="Optional context such as libraries or where you use it.">
            <Textarea aria-label="Details" value={draft.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Hooks, Suspense, React Query…" />
          </EditorSection>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import skill"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setJsonOpen(false);
          openEditor(null, { name: p.name || "", category: p.category || "", proficiency: p.proficiency !== undefined ? Number(p.proficiency) : 80, description: p.description || "" });
          toast("Draft ready — review it, then save.", "info");
        }}
      />
    </div>
  );
}
