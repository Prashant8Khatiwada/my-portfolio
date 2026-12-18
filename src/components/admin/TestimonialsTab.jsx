import React, { useMemo, useState } from "react";
import { Braces, MessageSquareQuote, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  Avatar, Badge, Button, Field, Input, Textarea, PageHeader, EmptyState, Skeleton, IconAction,
  SegmentedControl, Switch, SortableList, JsonAssistant, VisibilityPill, useToast,
} from "./adminUI";
import EditorShell, { EditorSection, useDraft, useObjectUrl } from "./EditorShell";
import ImageField from "./ImageField";
import { getTestimonialAvatar } from "../../lib/assetFallbacks";
import { cn } from "../../lib/utils";

const EMPTY = { name: "", role: "", company: "", content: "", rating: 5, active: true, avatar_url: null };
const TEMPLATE = { name: "John Doe", role: "Engineering Manager", company: "Acme Corp", content: "Fantastic job!", rating: 5, active: true };

const fromRow = (t) => ({
  name: t.name || "", role: t.role || "", company: t.company || "", content: t.content || "",
  rating: t.rating || 5, active: t.active !== false, avatar_url: t.avatar_url || null,
});

function Stars({ value, onChange, size = "sm" }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const cls = size === "lg" ? "h-7 w-7" : "h-3.5 w-3.5";
  if (!onChange) {
    return (
      <div className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn(cls, n <= value ? "fill-brand text-brand" : "text-border")} />)}
      </div>
    );
  }
  const labels = ["", "Poor", "Fair", "Good", "Great", "Excellent"];
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Star className={cn(cls, n <= shown ? "fill-brand text-brand" : "text-border")} />
          </button>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">{labels[shown]}</span>
    </div>
  );
}

export default function TestimonialsTab({ rows, loading, api }) {
  const toast = useToast();
  const [editor, setEditor] = useState({ open: false, id: null });
  const { draft, set, setDraft, reset, dirty } = useDraft(EMPTY);
  const [photoFile, setPhotoFile] = useState(null);
  const photoUrl = useObjectUrl(photoFile);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  const live = rows.filter((t) => t.active !== false).length;
  const visible = useMemo(() => {
    if (filter === "live") return rows.filter((t) => t.active !== false);
    if (filter === "draft") return rows.filter((t) => t.active === false);
    return rows;
  }, [rows, filter]);

  const openEditor = (row, initial) => {
    setPhotoFile(null);
    reset(row ? fromRow(row) : EMPTY);
    if (initial) setDraft(initial);
    setEditor({ open: true, id: row?.id || null });
  };
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));
  const isDirty = dirty || !!photoFile;

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.name.trim() || !draft.content.trim()) return toast("A name and the quote itself are required.", "warning");
    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(), role: draft.role.trim(), company: draft.company.trim(),
        content: draft.content.trim(), rating: Number(draft.rating) || 5, active: draft.active,
        avatar_url: draft.avatar_url,
      };
      if (photoFile) payload.avatar_url = await api.upload(photoFile, "testimonials");
      if (!editor.id) payload.display_order = rows.reduce((m, r) => Math.max(m, r.display_order ?? 0), -1) + 1;
      if (await api.save(editor.id, payload)) {
        toast(editor.id ? "Testimonial updated" : "Testimonial added");
        closeEditor();
      }
    } catch { /* upload error already shown */ } finally {
      setSaving(false);
    }
  };

  const preview = useMemo(() => {
    if (!editor.open) return null;
    const row = {
      ...draft,
      id: editor.id || "draft",
      name: draft.name || "Client Name",
      content: draft.content || "Their words will appear here.",
      avatar_url: photoUrl || draft.avatar_url,
    };
    const list = editor.id ? rows.map((r) => (r.id === editor.id ? row : r)) : [...rows, row];
    return { section: "testimonials", data: { testimonials: list.filter((r) => r.id === row.id || r.active !== false) }, itemData: { testimonials: [row] } };
  }, [editor, draft, photoUrl, rows]);

  const toggleLive = async (row) => {
    if (await api.patch(row.id, { active: row.active === false })) toast(row.active === false ? "Now live on portfolio" : "Moved to drafts");
  };

  return (
    <div>
      <PageHeader
        title="Testimonials"
        description="What clients and colleagues say about you. Drag to set the order."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={() => openEditor(null)}>New testimonial</Button>
          </>
        }
      >
        {rows.length > 0 && (
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: rows.length },
              { value: "live", label: "Live", count: live },
              { value: "draft", label: "Drafts", count: rows.length - live },
            ]}
          />
        )}
      </PageHeader>

      {loading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={MessageSquareQuote} title="No testimonials yet" description="Social proof goes a long way — add a quote from a happy client." action={<Button icon={Plus} onClick={() => openEditor(null)}>New testimonial</Button>} />
      ) : visible.length === 0 ? (
        <EmptyState icon={MessageSquareQuote} title="Nothing here" description="No testimonials match this filter." />
      ) : (
        <SortableList
          items={visible}
          disabled={filter !== "all"}
          onReorder={api.reorder}
          renderItem={(item, handle) => {
            const photo = getTestimonialAvatar(item.name, item.avatar_url);
            return (
              <div className={cn("group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-soft transition-colors hover:border-muted-foreground/25", item.active === false && "bg-muted/40")}>
                {handle}
                <button type="button" onClick={() => openEditor(item)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                  {photo ? (
                    <img src={photo} alt="" className={cn("h-12 w-12 flex-shrink-0 rounded-full border border-border object-cover", item.active === false && "grayscale")} />
                  ) : (
                    <Avatar name={item.name || "?"} size="lg" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[15px] font-semibold text-foreground">{item.name}</p>
                      {item.active === false && <Badge>Draft</Badge>}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{[item.role, item.company].filter(Boolean).join(" · ")}</p>
                    <p className="mt-1 line-clamp-1 text-sm text-foreground/80">“{item.content}”</p>
                  </div>
                  <div className="hidden md:block"><Stars value={item.rating || 5} /></div>
                </button>
                <div className="flex flex-shrink-0 items-center gap-0.5">
                  <VisibilityPill hidden={item.active === false} hiddenLabel="Draft" onClick={() => toggleLive(item)} hiddenTitle="Draft, not on your portfolio. Click to publish." liveTitle="Live on your portfolio. Click to move to drafts." />
                  <IconAction icon={Pencil} label="Edit" onClick={() => openEditor(item)} className="hidden sm:inline-flex" />
                  <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => api.remove(item.id, item.name)} />
                </div>
              </div>
            );
          }}
        />
      )}

      <EditorShell
        open={editor.open}
        title={editor.id ? draft.name || "Testimonial" : "New testimonial"}
        subtitle={editor.id ? "Editing testimonial" : "Add a quote from a client or colleague"}
        dirty={isDirty}
        saving={saving}
        onClose={closeEditor}
        onSubmit={submit}
        saveLabel={editor.id ? "Save changes" : "Add testimonial"}
        preview={preview}
        width="max-w-2xl"
      >
        <div className="space-y-5">
          <EditorSection title="Their words">
            <Field label="Quote" required hint={`${draft.content.length} characters · keep it to 2–4 sentences.`}>
              <Textarea value={draft.content} onChange={(e) => set("content", e.target.value)} rows={5} placeholder="Working with Prashant was…" className="text-[15px]" autoFocus={!editor.id} />
            </Field>
            <Field label="Rating">
              {() => <Stars value={Number(draft.rating) || 5} onChange={(n) => set("rating", n)} size="lg" />}
            </Field>
          </EditorSection>

          <EditorSection title="Who said it">
            <ImageField
              round
              aspect={1}
              maxWidth={800}
              value={draft.avatar_url}
              file={photoFile}
              onFileChange={setPhotoFile}
              onRemove={() => set("avatar_url", null)}
              fallback={!draft.avatar_url ? getTestimonialAvatar(draft.name, null) : null}
            />
            <Field label="Full name" required>
              <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Role">
                <Input value={draft.role} onChange={(e) => set("role", e.target.value)} placeholder="CTO" />
              </Field>
              <Field label="Company" optional>
                <Input value={draft.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme Inc." />
              </Field>
            </div>
          </EditorSection>

          <EditorSection title="Visibility">
            <Switch checked={draft.active} onChange={(v) => set("active", v)} label="Show on portfolio" description="Turn off to keep it as a draft." />
          </EditorSection>
        </div>
      </EditorShell>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import testimonial"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          setJsonOpen(false);
          openEditor(null, { ...EMPTY, name: p.name || "", role: p.role || "", company: p.company || "", content: p.content || "", rating: p.rating !== undefined ? Number(p.rating) : 5, active: p.active !== undefined ? Boolean(p.active) : true });
          toast("Draft ready — review it, then save.", "info");
        }}
      />
    </div>
  );
}
