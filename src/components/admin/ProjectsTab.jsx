import React, { useState, useRef, useEffect, useMemo } from "react";
import { Braces, ClipboardPaste, ExternalLink, EyeOff, FolderKanban, Github, ImagePlus, Plus, Star, X } from "lucide-react";
import {
  Button, Card, Field, Input, PageHeader, SearchInput, SegmentedControl, Sheet, Switch, Badge,
  EmptyState, SkeletonGrid, EditBtn, DeleteBtn, BulletEditor, FormSection, JsonAssistant, useToast,
} from "./adminUI";
import { cn } from "../../lib/utils";

const AI_PROMPT = `You are an expert technical copywriter and developer relations agent. Your task is to analyze the provided raw project details, codebase excerpts, or README content, and extract it into a highly polished, clean JSON metadata structure matching the schema below.

### INSTRUCTIONS:
1. **title**: Extract a clean, professional, and clear project name. Remove generic versioning or repo prefixes.
2. **description**: Write a highly engaging, professional description of the project, formatted as 2-3 clean, distinct bullet points / achievements separated by a newline character (\\n) (e.g., "Bullet point one\\nBullet point two"). Avoid generic text. It must be polished and ready to showcase on a premium developer portfolio.
3. **tags**: Identify and extract the exact technologies, frameworks, libraries, and languages used (e.g., ["React", "TypeScript", "Tailwind CSS", "Supabase", "Node.js"]). Order them by importance. Do not include generic tags.
4. **live_url**: If a live preview, website, or deployment URL is mentioned, extract it. Otherwise, set it to null.
5. **github_url**: If a GitHub, GitLab, or bitbucket repository URL is mentioned, extract it. Otherwise, set it to null.
6. **featured**: Determine if this is a major/signature project (true) or a standard project (false). Default to true if it seems like a core piece of work.
7. **display_order**: Set to 0.

### JSON SCHEMA:
{
  "title": "String",
  "description": "String",
  "tags": ["String"],
  "live_url": "String or null",
  "github_url": "String or null",
  "featured": Boolean,
  "display_order": Number
}

### CRITICAL REQUIREMENT:
Output ONLY the JSON block. Do not include markdown code block styling (\`\`\`json), no introduction, no conversational filler, and no explanation.

Here are the project details to analyze:
[INSERT YOUR PROJECT DESCRIPTION, README CONTENT, OR BULLET POINTS HERE]`;

function ImageDrop({ file, setFile, existingUrl }) {
  const toast = useToast();
  const input = useRef(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = (f) => {
    if (f && f.type.startsWith("image/")) setFile(f);
    else if (f) toast("Please choose an image file.", "warning");
  };

  const pasteFromClipboard = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) {
          const blob = await item.getType(type);
          setFile(new File([blob], `pasted-image-${Date.now()}.${type.split("/")[1]}`, { type }));
          toast("Image pasted from clipboard", "success");
          return;
        }
      }
      toast("No image found in the clipboard.", "warning");
    } catch {
      toast("Click the drop area and press Ctrl/⌘ + V to paste.", "info");
    }
  };

  const shown = preview || existingUrl;

  return (
    <div
      tabIndex={0}
      onPaste={(e) => {
        const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
        if (item) { e.preventDefault(); accept(item.getAsFile()); toast("Image pasted from clipboard", "success"); }
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files?.[0]); }}
      className={cn(
        "relative overflow-hidden rounded-xl border-2 border-dashed transition-colors outline-none focus-visible:ring-4 focus-visible:ring-primary/15",
        dragging ? "border-primary bg-accent" : "border-border bg-muted/40 hover:border-muted-foreground/30",
      )}
    >
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => accept(e.target.files?.[0])} />
      {shown ? (
        <div className="group relative aspect-[16/9]">
          <img src={shown} alt="Thumbnail preview" className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            <Button size="sm" variant="secondary" onClick={() => input.current?.click()}>Replace</Button>
            {file && <Button size="sm" variant="secondary" icon={X} onClick={() => setFile(null)}>Undo</Button>}
          </div>
          {file && <Badge tone="primary" className="absolute left-2 top-2">New image · {file.name.slice(0, 24)}</Badge>}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-card text-muted-foreground shadow-soft">
            <ImagePlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Drop an image, or paste one</p>
            <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG or WebP · 16:9 looks best</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => input.current?.click()}>Browse</Button>
            <Button size="sm" variant="ghost" icon={ClipboardPaste} onClick={pasteFromClipboard}>Paste</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function TagPreview({ tags }) {
  const list = (typeof tags === "string" ? tags.split(",") : tags || []).map((t) => t.trim()).filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {list.map((t, i) => <Badge key={`${t}-${i}`} tone="primary">{t}</Badge>)}
    </div>
  );
}

export default function ProjectsTab({
  projects, projectLoading, projectForm, setProjectForm,
  projectImageFile, setProjectImageFile,
  editingProjectId, setEditingProjectId,
  resetProjectForm, saveProject, deleteProject, saving,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const editing = projects.find((p) => p.id === editingProjectId);
  const set = (key, value) => setProjectForm((f) => ({ ...f, [key]: value }));

  const counts = useMemo(() => ({
    all: projects.length,
    featured: projects.filter((p) => p.featured).length,
    hidden: projects.filter((p) => p.active === false).length,
  }), [projects]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === "featured" && !p.featured) return false;
      if (filter === "hidden" && p.active !== false) return false;
      if (!q) return true;
      return `${p.title} ${p.description} ${(p.tags || []).join(" ")}`.toLowerCase().includes(q);
    });
  }, [projects, query, filter]);

  const openNew = () => { resetProjectForm(); setOpen(true); };
  const openEdit = (project) => {
    setEditingProjectId(project.id);
    setProjectImageFile(null);
    setProjectForm({
      title: project.title || "",
      description: project.description || "",
      tags: (project.tags || []).join(", "),
      live_url: project.live_url || "",
      github_url: project.github_url || "",
      featured: Boolean(project.featured),
      display_order: project.display_order || 0,
      active: project.active !== false,
    });
    setOpen(true);
  };
  const close = () => { setOpen(false); resetProjectForm(); };

  const submit = async (e) => {
    const ok = await saveProject(e);
    if (ok) setOpen(false);
  };

  const fromJson = (p) => ({
    title: p.title || "",
    description: p.description || "",
    tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
    live_url: p.live_url || "",
    github_url: p.github_url || "",
    featured: p.featured !== undefined ? Boolean(p.featured) : false,
    display_order: p.display_order !== undefined ? Number(p.display_order) : 0,
    active: p.active !== undefined ? Boolean(p.active) : true,
  });

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Case studies and work samples shown in your portfolio."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>AI import</Button>
            <Button icon={Plus} onClick={openNew}>New project</Button>
          </>
        }
      >
        {projects.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All", count: counts.all },
                { value: "featured", label: "Featured", count: counts.featured },
                { value: "hidden", label: "Hidden", count: counts.hidden },
              ]}
            />
            <SearchInput value={query} onChange={setQuery} placeholder="Search projects or tech…" className="sm:w-72" />
          </div>
        )}
      </PageHeader>

      {projectLoading ? (
        <SkeletonGrid itemClass="h-72" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Add your first project to start building your portfolio."
          action={<Button icon={Plus} onClick={openNew}>New project</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No matching projects" description="Try a different search or filter." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <Card key={project.id} className={cn("group flex flex-col overflow-hidden transition-shadow hover:shadow-pop", project.active === false && "opacity-70")}>
              <button type="button" onClick={() => openEdit(project)} className="relative block aspect-[16/9] w-full overflow-hidden bg-muted text-left" aria-label={`Edit ${project.title}`}>
                {project.image_url ? (
                  <img src={project.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <FolderKanban className="w-8 h-8 text-muted-foreground/40" />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  {project.featured && <Badge tone="warning" className="bg-card/90 backdrop-blur"><Star className="w-3 h-3 fill-current" />Featured</Badge>}
                  {project.active === false && <Badge className="bg-card/90 backdrop-blur"><EyeOff className="w-3 h-3" />Hidden</Badge>}
                </div>
              </button>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[15px] font-semibold text-foreground leading-snug line-clamp-1">{project.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed line-clamp-2 flex-1">
                  {(project.description || "").split("\n")[0]}
                </p>
                {(project.tags || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {project.tags.slice(0, 4).map((tag, i) => <Badge key={i}>{tag}</Badge>)}
                    {project.tags.length > 4 && <span className="text-[11px] text-muted-foreground self-center">+{project.tags.length - 4}</span>}
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center gap-0.5">
                    {project.live_url && (
                      <a href={project.live_url} target="_blank" rel="noopener noreferrer" aria-label="Open live site" title="Live site" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label="Open repository" title="Repository" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                        <Github className="w-4 h-4" />
                      </a>
                    )}
                    <span className="ml-1 text-[11px] text-muted-foreground tabular-nums">#{project.display_order ?? 0}</span>
                  </div>
                  <div className="flex gap-0.5">
                    <EditBtn onClick={() => openEdit(project)} />
                    <DeleteBtn onClick={() => deleteProject(project.id)} />
                  </div>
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
        width="max-w-2xl"
        title={editingProjectId ? "Edit project" : "New project"}
        description={editingProjectId ? editing?.title : "Add a project to your portfolio."}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingProjectId ? "Save changes" : "Create project"}</Button>
          </>
        }
      >
        <div className="space-y-8">
          <FormSection title="Basics">
            <Field label="Title" required>
              <Input value={projectForm.title} onChange={(e) => set("title", e.target.value)} placeholder="My awesome project" required />
            </Field>
            <Field label="Highlights" hint="Each point becomes a bullet on the project card.">
              {() => <BulletEditor value={projectForm.description} onChange={(v) => set("description", v)} />}
            </Field>
            <Field label="Technologies" hint="Separate with commas.">
              {(id) => (
                <div className="space-y-2">
                  <Input id={id} value={projectForm.tags} onChange={(e) => set("tags", e.target.value)} placeholder="React, TypeScript, Tailwind, Supabase" />
                  <TagPreview tags={projectForm.tags} />
                </div>
              )}
            </Field>
          </FormSection>

          <FormSection title="Thumbnail">
            <ImageDrop file={projectImageFile} setFile={setProjectImageFile} existingUrl={editing?.image_url} />
          </FormSection>

          <FormSection title="Links">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Live site" optional>
                <Input type="url" value={projectForm.live_url} onChange={(e) => set("live_url", e.target.value)} placeholder="https://example.com" />
              </Field>
              <Field label="Repository" optional>
                <Input type="url" value={projectForm.github_url} onChange={(e) => set("github_url", e.target.value)} placeholder="https://github.com/user/repo" />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Visibility">
            <div className="divide-y divide-border rounded-xl border border-border">
              <Switch className="p-4" checked={projectForm.active !== false} onChange={(v) => set("active", v)} label="Visible on portfolio" description="Hidden projects stay here as drafts." />
              <Switch className="p-4" checked={!!projectForm.featured} onChange={(v) => set("featured", v)} label="Featured" description="Highlighted on the front page and used in the CV." />
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Display order</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Lower numbers appear first.</p>
                </div>
                <Input type="number" aria-label="Display order" className="w-24 text-right" value={projectForm.display_order} onChange={(e) => set("display_order", e.target.value)} />
              </div>
            </div>
          </FormSection>
        </div>
      </Sheet>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="AI project import"
        description="Generate a project from a README or rough notes using any AI chat."
        copyText={AI_PROMPT}
        copyLabel="Copy AI prompt"
        onApply={(p) => {
          resetProjectForm();
          setProjectForm(fromJson(p));
          setJsonOpen(false);
          setOpen(true);
          toast("Loaded — review the details, then create.", "info");
        }}
        extraAction={{
          label: "Create directly",
          onClick: async (p) => {
            const f = fromJson(p);
            const ok = await saveProject(null, {
              ...f,
              title: f.title || "Untitled Project",
              tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
              live_url: f.live_url || null,
              github_url: f.github_url || null,
            });
            if (ok) setJsonOpen(false);
          },
        }}
      />
    </div>
  );
}
