import React, { useState } from "react";
import {
  Braces, Code, Palette, Zap, Globe, Smartphone, Server, Database, LayoutTemplate, Search,
  ShieldCheck, Rocket, PenTool, Cloud, Gauge, Plus, Wrench, Sparkles, Boxes,
} from "lucide-react";
import {
  Button, Card, Field, Input, Textarea, PageHeader, Sheet, EmptyState, SkeletonGrid,
  EditBtn, DeleteBtn, FormSection, JsonAssistant, useToast,
} from "./adminUI";
import { cn } from "../../lib/utils";

export const SERVICE_ICONS = {
  Code, Palette, Zap, Globe, Smartphone, Server, Database, LayoutTemplate, Search,
  ShieldCheck, Rocket, PenTool, Cloud, Gauge, Sparkles, Boxes,
};

const TEMPLATE = { title: "Performance Optimization", description: "Speed fixes, core web vitals, SEO audits.", icon: "Zap", display_order: 0 };

export default function ServicesTab({
  services, loading, serviceForm, setServiceForm, emptyForm,
  editingServiceId, setEditingServiceId, saveSimple, deleteSimple, saving,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const set = (key, value) => setServiceForm((f) => ({ ...f, [key]: value }));

  const reset = () => { setEditingServiceId(null); setServiceForm(emptyForm); };
  const openNew = () => { reset(); setOpen(true); };
  const openEdit = (item) => {
    setEditingServiceId(item.id);
    setServiceForm({ title: item.title || "", description: item.description || "", icon: item.icon || "Code", display_order: item.display_order || 0 });
    setOpen(true);
  };
  const close = () => { setOpen(false); reset(); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await saveSimple("services", editingServiceId, {
        title: serviceForm.title, description: serviceForm.description, icon: serviceForm.icon,
        display_order: Number(serviceForm.display_order) || 0,
      }, reset);
      setOpen(false);
    } catch { /* toast shown by mutation */ }
  };

  const isCustomIcon = serviceForm.icon && !SERVICE_ICONS[serviceForm.icon];

  return (
    <div>
      <PageHeader
        title="Services"
        description="The kinds of work you offer to clients."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>Import JSON</Button>
            <Button icon={Plus} onClick={openNew}>New service</Button>
          </>
        }
      />

      {loading ? (
        <SkeletonGrid itemClass="h-44" />
      ) : services.length === 0 ? (
        <EmptyState icon={Wrench} title="No services yet" description="List what you offer so clients know how you can help." action={<Button icon={Plus} onClick={openNew}>New service</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((item) => {
            const Icon = SERVICE_ICONS[item.icon] || Wrench;
            return (
              <Card key={item.id} className="group flex flex-col p-5 transition-shadow hover:shadow-pop">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                    <EditBtn onClick={() => openEdit(item)} />
                    <DeleteBtn onClick={() => deleteSimple("services", item.id)} />
                  </div>
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed line-clamp-3">{item.description}</p>
              </Card>
            );
          })}
        </div>
      )}

      <Sheet
        open={open}
        onClose={close}
        as="form"
        onSubmit={submit}
        title={editingServiceId ? "Edit service" : "New service"}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingServiceId ? "Save changes" : "Add service"}</Button>
          </>
        }
      >
        <div className="space-y-8">
          <FormSection>
            <Field label="Title" required>
              <Input value={serviceForm.title} onChange={(e) => set("title", e.target.value)} placeholder="Web Development" required />
            </Field>
            <Field label="Description">
              <Textarea value={serviceForm.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="What's included, who it's for…" />
            </Field>
          </FormSection>

          <FormSection title="Icon">
            <div className="grid grid-cols-8 gap-2" role="radiogroup" aria-label="Icon">
              {Object.entries(SERVICE_ICONS).map(([name, Icon]) => (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={serviceForm.icon === name}
                  aria-label={name}
                  title={name}
                  onClick={() => set("icon", name)}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-lg border transition-colors",
                    serviceForm.icon === name ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/20" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </button>
              ))}
            </div>
            <Field label="Or type an icon name" hint={isCustomIcon ? "Custom name — no preview available here." : "Any Lucide icon name."}>
              <Input value={serviceForm.icon} onChange={(e) => set("icon", e.target.value)} placeholder="Code" />
            </Field>
          </FormSection>

          <FormSection title="Ordering">
            <Field label="Display order" hint="Lower numbers appear first.">
              <Input type="number" className="w-32" value={serviceForm.display_order} onChange={(e) => set("display_order", e.target.value)} />
            </Field>
          </FormSection>
        </div>
      </Sheet>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="Import service"
        copyText={JSON.stringify(TEMPLATE, null, 2)}
        onApply={(p) => {
          reset();
          setServiceForm({ title: p.title || "", description: p.description || "", icon: p.icon || "Code", display_order: p.display_order !== undefined ? Number(p.display_order) : 0 });
          setJsonOpen(false);
          setOpen(true);
          toast("Loaded — review, then save.", "info");
        }}
      />
    </div>
  );
}
