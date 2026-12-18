import React, { useMemo, useState } from "react";
import { Braces, MessageSquareQuote, Plus, Quote, Star } from "lucide-react";
import {
  Button, Card, Field, Input, Textarea, PageHeader, Sheet, EmptyState, SkeletonGrid, Badge, Avatar,
  SegmentedControl, Switch, EditBtn, DeleteBtn, FormSection, JsonAssistant, useToast,
} from "./adminUI";
import { cn } from "../../lib/utils";

const TEMPLATE = { name: "John Doe", role: "Engineering Manager", company: "Acme Corp", content: "Fantastic job!", rating: 5, display_order: 0, active: true };

function Stars({ value, onChange, size = "sm" }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const cls = size === "lg" ? "w-7 h-7" : "w-3.5 h-3.5";
  if (!onChange) {
    return (
      <div className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn(cls, n <= value ? "fill-brand text-brand" : "text-border")} />)}
      </div>
    );
  }
  return (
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
  );
}

export default function TestimonialsTab({
  testimonials, loading, testimonialForm, setTestimonialForm, emptyForm,
  editingTestimonialId, setEditingTestimonialId, saveSimple, deleteSimple, saving,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const set = (key, value) => setTestimonialForm((f) => ({ ...f, [key]: value }));

  const reset = () => { setEditingTestimonialId(null); setTestimonialForm(emptyForm); };
  const openNew = () => { reset(); setOpen(true); };
  const openEdit = (item) => {
    setEditingTestimonialId(item.id);
    setTestimonialForm({ name: item.name || "", role: item.role || "", company: item.company || "", content: item.content || "", rating: item.rating || 5, display_order: item.display_order || 0, active: item.active !== false });
    setOpen(true);
  };
  const close = () => { setOpen(false); reset(); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await saveSimple("testimonials", editingTestimonialId, {
        name: testimonialForm.name, role: testimonialForm.role, company: testimonialForm.company,
        content: testimonialForm.content, rating: Number(testimonialForm.rating) || 5,
        display_order: Number(testimonialForm.display_order) || 0, active: Boolean(testimonialForm.active),
      }, reset);
      setOpen(false);
    } catch { /* toast shown by mutation */ }
  };

  const live = testimonials.filter((t) => t.active !== false).length;
  const visible = useMemo(() => {
    if (filter === "live") return testimonials.filter((t) => t.active !== false);
    if (filter === "draft") return testimonials.filter((t) => t.active === false);
    return testimonials;
  }, [testimonials, filter]);

  return (
    <div>
      <PageHeader
        title="Testimonials"
        description="What clients and colleagues say about working with you."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={openNew}>New testimonial</Button>
          </>
        }
      >
        {testimonials.length > 0 && (
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: testimonials.length },
              { value: "live", label: "Live", count: live },
              { value: "draft", label: "Drafts", count: testimonials.length - live },
            ]}
          />
        )}
      </PageHeader>

      {loading ? (
        <SkeletonGrid count={4} className="grid grid-cols-1 gap-4 md:grid-cols-2" itemClass="h-52" />
      ) : testimonials.length === 0 ? (
        <EmptyState icon={MessageSquareQuote} title="No testimonials yet" description="Social proof goes a long way — add a quote from a happy client." action={<Button icon={Plus} onClick={openNew}>New testimonial</Button>} />
      ) : visible.length === 0 ? (
        <EmptyState icon={MessageSquareQuote} title="Nothing here" description="No testimonials match this filter." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((item) => (
            <Card key={item.id} className={cn("group relative flex flex-col p-5 transition-shadow hover:shadow-pop", item.active === false && "opacity-75")}>
              <Quote className="absolute right-5 top-5 w-8 h-8 text-muted/80 dark:text-muted" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <Stars value={item.rating || 5} />
                {item.active === false && <Badge>Draft</Badge>}
              </div>
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-foreground/90 line-clamp-4">“{item.content}”</p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={item.name || "?"} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.role}{item.company ? ` · ${item.company}` : ""}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                  <EditBtn onClick={() => openEdit(item)} />
                  <DeleteBtn onClick={() => deleteSimple("testimonials", item.id)} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Sheet
        open={open}
        onClose={close}
        as="form"
        onSubmit={submit}
        title={editingTestimonialId ? "Edit testimonial" : "New testimonial"}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingTestimonialId ? "Save changes" : "Add testimonial"}</Button>
          </>
        }
      >
        <div className="space-y-8">
          <FormSection title="Quote">
            <Field label="Testimonial" required hint={`${testimonialForm.content.length} characters`}>
              <Textarea value={testimonialForm.content} onChange={(e) => set("content", e.target.value)} rows={5} placeholder="Working with Prashant was…" required />
            </Field>
            <Field label="Rating">
              {() => <Stars value={Number(testimonialForm.rating) || 5} onChange={(n) => set("rating", n)} size="lg" />}
            </Field>
          </FormSection>

          <FormSection title="Author">
            <Field label="Name" required>
              <Input value={testimonialForm.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" required />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Role" required>
                <Input value={testimonialForm.role} onChange={(e) => set("role", e.target.value)} placeholder="CTO" required />
              </Field>
              <Field label="Company" optional>
                <Input value={testimonialForm.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme Inc." />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Visibility">
            <div className="divide-y divide-border rounded-xl border border-border">
              <Switch className="p-4" checked={!!testimonialForm.active} onChange={(v) => set("active", v)} label="Show on portfolio" description="Turn off to keep it as a draft." />
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Display order</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Lower numbers appear first.</p>
                </div>
                <Input type="number" aria-label="Display order" className="w-24 text-right" value={testimonialForm.display_order} onChange={(e) => set("display_order", e.target.value)} />
              </div>
            </div>
          </FormSection>
        </div>
      </Sheet>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import testimonial"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          reset();
          setTestimonialForm({ name: p.name || "", role: p.role || "", company: p.company || "", content: p.content || "", rating: p.rating !== undefined ? Number(p.rating) : 5, display_order: p.display_order !== undefined ? Number(p.display_order) : 0, active: p.active !== undefined ? Boolean(p.active) : true });
          setJsonOpen(false);
          setOpen(true);
          toast("Loaded — review, then save.", "info");
        }}
      />
    </div>
  );
}
