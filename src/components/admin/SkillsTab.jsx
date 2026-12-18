import React, { useMemo, useState } from "react";
import { Braces, Layers, Plus } from "lucide-react";
import {
  Button, Card, Field, Input, Textarea, PageHeader, Sheet, EmptyState, Skeleton, Badge, SearchInput,
  EditBtn, DeleteBtn, FormSection, JsonAssistant, useToast,
} from "./adminUI";

const TEMPLATE = { name: "TypeScript", category: "Languages", proficiency: 90, description: "...", display_order: 0 };

const level = (p) => (p >= 85 ? "Expert" : p >= 65 ? "Advanced" : p >= 40 ? "Intermediate" : "Learning");

export default function SkillsTab({
  skills, loading, skillForm, setSkillForm, emptyForm,
  editingSkillId, setEditingSkillId, saveSimple, deleteSimple, saving,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [query, setQuery] = useState("");
  const set = (key, value) => setSkillForm((f) => ({ ...f, [key]: value }));

  const reset = () => { setEditingSkillId(null); setSkillForm(emptyForm); };
  const openNew = (category = "") => { reset(); if (category) setSkillForm({ ...emptyForm, category }); setOpen(true); };
  const openEdit = (item) => {
    setEditingSkillId(item.id);
    setSkillForm({ name: item.name || "", category: item.category || "", proficiency: item.proficiency || 80, description: item.description || "", display_order: item.display_order || 0 });
    setOpen(true);
  };
  const close = () => { setOpen(false); reset(); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await saveSimple("skills", editingSkillId, {
        name: skillForm.name, category: skillForm.category,
        proficiency: Number(skillForm.proficiency) || 80, description: skillForm.description,
        display_order: Number(skillForm.display_order) || 0,
      }, reset);
      setOpen(false);
    } catch { /* toast shown by mutation */ }
  };

  const categories = useMemo(() => [...new Set(skills.map((s) => s.category).filter(Boolean))], [skills]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map();
    skills
      .filter((s) => !q || `${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q))
      .forEach((s) => {
        const key = s.category || "Uncategorised";
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(s);
      });
    return [...map.entries()];
  }, [skills, query]);

  const prof = Number(skillForm.proficiency) || 0;

  return (
    <div>
      <PageHeader
        title="Skills"
        description="Technologies and tools, grouped by category."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={() => openNew()}>New skill</Button>
          </>
        }
      >
        {skills.length > 0 && <SearchInput value={query} onChange={setQuery} placeholder="Search skills…" className="sm:w-72" />}
      </PageHeader>

      {loading ? (
        <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}</div>
      ) : skills.length === 0 ? (
        <EmptyState icon={Layers} title="No skills yet" description="Add the technologies you work with." action={<Button icon={Plus} onClick={() => openNew()}>New skill</Button>} />
      ) : groups.length === 0 ? (
        <EmptyState icon={Layers} title="No matching skills" description="Try a different search." />
      ) : (
        <div className="space-y-4">
          {groups.map(([category, items]) => (
            <Card key={category}>
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{category}</h3>
                  <Badge>{items.length}</Badge>
                </div>
                <Button variant="ghost" size="sm" icon={Plus} onClick={() => openNew(category === "Uncategorised" ? "" : category)}>Add</Button>
              </div>
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.id} className="group flex items-center gap-4 px-5 py-3 hover:bg-muted/40 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                        <span className="hidden sm:inline text-xs text-muted-foreground">{level(item.proficiency)}</span>
                      </div>
                      {item.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>}
                    </div>
                    <div className="hidden w-40 items-center gap-3 sm:flex">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${item.proficiency}%` }} />
                      </div>
                      <span className="w-9 text-right text-xs font-medium tabular-nums text-muted-foreground">{item.proficiency}%</span>
                    </div>
                    <div className="flex gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                      <EditBtn onClick={() => openEdit(item)} />
                      <DeleteBtn onClick={() => deleteSimple("skills", item.id)} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <Sheet
        open={open}
        onClose={close}
        as="form"
        onSubmit={submit}
        title={editingSkillId ? "Edit skill" : "New skill"}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingSkillId ? "Save changes" : "Add skill"}</Button>
          </>
        }
      >
        <div className="space-y-8">
          <FormSection>
            <Field label="Name" required>
              <Input value={skillForm.name} onChange={(e) => set("name", e.target.value)} placeholder="React" required />
            </Field>
            <Field label="Category" hint={categories.length ? "Pick an existing one or type a new category." : undefined}>
              {(id) => (
                <div className="space-y-2">
                  <Input id={id} list="skill-categories" value={skillForm.category} onChange={(e) => set("category", e.target.value)} placeholder="Frontend" />
                  <datalist id="skill-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
                  {categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((c) => (
                        <button key={c} type="button" onClick={() => set("category", c)} className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${skillForm.category === c ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:bg-muted"}`}>
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Field>
          </FormSection>

          <FormSection title="Proficiency">
            <div className="rounded-xl border border-border p-4">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-3xl font-semibold text-foreground tabular-nums">{prof}%</span>
                <Badge tone="primary">{level(prof)}</Badge>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={prof}
                onChange={(e) => set("proficiency", e.target.value)}
                aria-label="Proficiency"
                className="mt-4 w-full accent-[hsl(var(--primary))] cursor-pointer"
              />
              <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                <span>Learning</span><span>Intermediate</span><span>Advanced</span><span>Expert</span>
              </div>
            </div>
          </FormSection>

          <FormSection>
            <Field label="Details" optional hint="Libraries or context, e.g. “Hooks, Suspense, React Query”.">
              <Textarea value={skillForm.description} onChange={(e) => set("description", e.target.value)} rows={3} />
            </Field>
            <Field label="Display order" hint="Lower numbers appear first.">
              <Input type="number" className="w-32" value={skillForm.display_order} onChange={(e) => set("display_order", e.target.value)} />
            </Field>
          </FormSection>
        </div>
      </Sheet>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import skill"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          reset();
          setSkillForm({ name: p.name || "", category: p.category || "", proficiency: p.proficiency !== undefined ? Number(p.proficiency) : 80, description: p.description || "", display_order: p.display_order !== undefined ? Number(p.display_order) : 0 });
          setJsonOpen(false);
          setOpen(true);
          toast("Loaded — review, then save.", "info");
        }}
      />
    </div>
  );
}
