import React, { useMemo, useState } from "react";
import { Braces, Copy, ExternalLink, Eye, EyeOff, FolderKanban, Github, MoreVertical, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  Button, Field, Input, PageHeader, SearchInput, SegmentedControl, Switch, Badge,
  EmptyState, Skeleton, IconAction, BulletEditor, TagInput, SortableList, JsonAssistant, Popover, MenuItem, Modal, VisibilityPill, useToast,
} from "./adminUI";
import EditorShell, { EditorSection, useDraft, useObjectUrl } from "./EditorShell";
import ImageField from "./ImageField";
import { getProjectImage } from "../../lib/assetFallbacks";
import { featureCopy, isShown, points, projectLine } from "../../lib/copy";
import { cn } from "../../lib/utils";

const VISIBILITY_SQL = "alter table projects add column if not exists active boolean not null default true;";

const EMPTY = { title: "", description: "", tags: [], live_url: "", github_url: "", featured: false, active: true, image_url: null };

const AI_PROMPT = `You are an expert technical copywriter and developer relations agent. Your task is to analyze the provided raw project details, codebase excerpts, or README content, and extract it into a highly polished, clean JSON metadata structure matching the schema below.

### INSTRUCTIONS:
1. **title**: Extract a clean, professional, and clear project name. Remove generic versioning or repo prefixes.
2. **description**: Write a highly engaging, professional description of the project, formatted as 2-3 clean, distinct bullet points / achievements separated by a newline character (\\n) (e.g., "Bullet point one\\nBullet point two"). Avoid generic text. It must be polished and ready to showcase on a premium developer portfolio.
3. **tags**: Identify and extract the exact technologies, frameworks, libraries, and languages used (e.g., ["React", "TypeScript", "Tailwind CSS", "Supabase", "Node.js"]). Order them by importance. Do not include generic tags.
4. **live_url**: If a live preview, website, or deployment URL is mentioned, extract it. Otherwise, set it to null.
5. **github_url**: If a GitHub, GitLab, or bitbucket repository URL is mentioned, extract it. Otherwise, set it to null.
6. **featured**: Determine if this is a major/signature project (true) or a standard project (false). Default to true if it seems like a core piece of work.

### JSON SCHEMA:
{
  "title": "String",
  "description": "String",
  "tags": ["String"],
  "live_url": "String or null",
  "github_url": "String or null",
  "featured": Boolean
}

### CRITICAL REQUIREMENT:
Output ONLY the JSON block. Do not include markdown code block styling (\`\`\`json), no introduction, no conversational filler, and no explanation.

Here are the project details to analyze:
[INSERT YOUR PROJECT DESCRIPTION, README CONTENT, OR BULLET POINTS HERE]`;

const fromRow = (p) => ({
  title: p.title || "",
  description: p.description || "",
  tags: Array.isArray(p.tags) ? p.tags : [],
  live_url: p.live_url || "",
  github_url: p.github_url || "",
  featured: Boolean(p.featured),
  active: p.active !== false,
  image_url: p.image_url || null,
});

const fromJson = (p) => ({
  ...EMPTY,
  title: p.title || "",
  description: p.description || "",
  tags: Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
  live_url: p.live_url || "",
  github_url: p.github_url || "",
  featured: p.featured !== undefined ? Boolean(p.featured) : false,
  active: p.active !== undefined ? Boolean(p.active) : true,
});

function LinkInput({ value, onChange, placeholder, icon: Icon }) {
  const valid = /^https?:\/\/\S+\.\S+/.test(value || "");
  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="url" className="pl-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      </div>
      <a
        href={valid ? value : undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={!valid}
        title="Open link"
        className={cn("inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground", valid ? "hover:bg-muted hover:text-foreground" : "pointer-events-none opacity-40")}
      >
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}

export default function ProjectsTab({ rows, loading, api }) {
  const toast = useToast();
  const [editor, setEditor] = useState({ open: false, id: null });
  const { draft, set, setDraft, reset, dirty } = useDraft(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const imageUrl = useObjectUrl(imageFile);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const allTags = useMemo(() => [...new Set(rows.flatMap((p) => p.tags || []))].sort(), [rows]);
  const counts = useMemo(() => ({
    all: rows.length,
    featured: rows.filter((p) => p.featured).length,
    hidden: rows.filter((p) => p.active === false).length,
  }), [rows]);

  const filtering = filter !== "all" || query.trim() !== "";
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((p) => {
      if (filter === "featured" && !p.featured) return false;
      if (filter === "hidden" && p.active !== false) return false;
      return !q || `${p.title} ${p.description} ${(p.tags || []).join(" ")}`.toLowerCase().includes(q);
    });
  }, [rows, query, filter]);

  const openEditor = (row, initial) => {
    setImageFile(null);
    reset(row ? fromRow(row) : EMPTY);
    if (initial) setDraft(initial);
    setEditor({ open: true, id: row?.id || null });
  };
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));

  const editing = rows.find((p) => p.id === editor.id);
  const isDirty = dirty || !!imageFile;

  const payloadFrom = (d) => ({
    title: d.title.trim(),
    description: d.description.split("\n").map((l) => l.trim()).filter(Boolean).join("\n"),
    tags: d.tags,
    live_url: d.live_url.trim() || null,
    github_url: d.github_url.trim() || null,
    featured: d.featured,
    active: d.active,
    image_url: d.image_url,
  });

  const submit = async (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return toast("Give the project a title first.", "warning");
    setSaving(true);
    try {
      const payload = payloadFrom(draft);
      if (imageFile) payload.image_url = await api.upload(imageFile, "projects");
      if (!editor.id) payload.display_order = rows.reduce((m, r) => Math.max(m, r.display_order ?? 0), -1) + 1;
      if (await api.save(editor.id, payload)) {
        toast(editor.id ? "Project updated" : "Project created");
        closeEditor();
      }
    } catch { /* upload error already shown */ } finally {
      setSaving(false);
    }
  };

  // What the public Work section would show with this draft in place.
  const preview = useMemo(() => {
    if (!editor.open) return null;
    const row = { ...(editing || {}), ...payloadFrom(draft), id: editor.id || "draft", image_url: imageUrl || draft.image_url };
    if (!row.title) row.title = "Untitled project";
    const list = editor.id ? rows.map((r) => (r.id === editor.id ? row : r)) : [...rows, row];
    const projects = list.filter((r) => r.id === row.id || (r.active !== false && isShown(r)));
    const version = JSON.stringify(row);
    return { section: "projects", data: { projects, version }, itemData: { projects: [row], version } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, draft, imageUrl, rows]);

  // Hiding needs the `active` column (scripts/sql/phase13_project_visibility.sql). Rows come back
  // from `select *`, so a missing key means the column isn't there yet.
  const canHide = rows.length === 0 || rows.some((r) => "active" in r);
  const [setupOpen, setSetupOpen] = useState(false);
  const quickToggle = async (row, patch, message) => {
    if (await api.patch(row.id, patch)) toast(message);
  };
  const toggleVisible = (row) => {
    if (!canHide) return setSetupOpen(true);
    const show = row.active === false;
    quickToggle(row, { active: show }, show ? `“${row.title}” is live on your portfolio` : `“${row.title}” is hidden from your portfolio`);
  };

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Case studies and work samples. Drag to set the order they appear in."
        actions={
          <>
            <Button variant="secondary" icon={Braces} onClick={() => setJsonOpen(true)}>AI import</Button>
            <Button icon={Plus} onClick={() => openEditor(null)}>New project</Button>
          </>
        }
      >
        {rows.length > 0 && (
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

      {loading ? (
        <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[84px] w-full rounded-xl" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Add your first project, or paste a README into AI import to draft one for you."
          action={<Button icon={Plus} onClick={() => openEditor(null)}>New project</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No matching projects" description="Try a different search or filter." />
      ) : (
        <SortableList
          items={visible}
          disabled={filtering}
          onReorder={api.reorder}
          renderItem={(project, handle) => {
            const thumb = getProjectImage(project.title, project.image_url);
            const firstLine = (project.description || "").split("\n")[0];
            return (
              <div
                className={cn(
                  "group flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 pr-3 shadow-soft transition-colors hover:border-muted-foreground/25",
                  project.active === false && "bg-muted/40",
                )}
              >
                {handle}
                <button type="button" onClick={() => openEditor(project)} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4 text-left">
                  <div className="relative aspect-[2/1] w-20 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-36">
                    {thumb ? (
                      <img src={thumb} alt="" loading="lazy" className={cn("h-full w-full object-cover", project.active === false && "grayscale opacity-60")} />
                    ) : (
                      <div className="flex h-full items-center justify-center"><FolderKanban className="h-5 w-5 text-muted-foreground/50" /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[15px] font-semibold text-foreground">{project.title}</p>
                      {project.featured && <Badge tone="warning" className="hidden sm:inline-flex"><Star className="h-3 w-3 fill-current" />Featured</Badge>}
                      {project.active === false && <Badge className="hidden sm:inline-flex"><EyeOff className="h-3 w-3" />Hidden</Badge>}
                    </div>
                    {firstLine && <p className="mt-0.5 truncate text-sm text-muted-foreground">{firstLine}</p>}
                    {(project.tags || []).length > 0 && (
                      <p className="mt-1 hidden truncate text-xs text-muted-foreground/80 md:block">{project.tags.join(" · ")}</p>
                    )}
                  </div>
                </button>
                <Popover
                  className="sm:hidden"
                  trigger={({ toggle }) => <IconAction icon={MoreVertical} label="Actions" onClick={toggle} className="sm:hidden" />}
                >
                  <MenuItem icon={Pencil} onClick={() => openEditor(project)}>Edit</MenuItem>
                  <MenuItem icon={Star} onClick={() => quickToggle(project, { featured: !project.featured }, project.featured ? "Removed from featured" : "Marked as featured")}>
                    {project.featured ? "Unfeature" : "Feature"}
                  </MenuItem>
                  <MenuItem icon={project.active === false ? Eye : EyeOff} onClick={() => toggleVisible(project)}>
                    {project.active === false ? "Show on portfolio" : "Hide from portfolio"}
                  </MenuItem>
                  <MenuItem icon={Trash2} tone="danger" onClick={() => api.remove(project.id, project.title)}>Delete</MenuItem>
                </Popover>
                <div className="hidden flex-shrink-0 items-center gap-0.5 sm:flex">
                  <IconAction
                    icon={Star}
                    label={project.featured ? "Remove from featured" : "Mark as featured"}
                    onClick={() => quickToggle(project, { featured: !project.featured }, project.featured ? "Removed from featured" : "Marked as featured")}
                    className={project.featured ? "text-warning hover:text-warning [&_svg]:fill-current" : ""}
                  />
                  <VisibilityPill hidden={project.active === false} onClick={() => toggleVisible(project)} />
                  <IconAction icon={Pencil} label="Edit" onClick={() => openEditor(project)} />
                  <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => api.remove(project.id, project.title)} />
                </div>
              </div>
            );
          }}
        />
      )}
      {filtering && visible.length > 1 && <p className="mt-3 text-center text-xs text-muted-foreground">Clear the search and filter to reorder.</p>}

      <EditorShell
        open={editor.open}
        title={editor.id ? draft.title || "Untitled project" : "New project"}
        subtitle={editor.id ? "Editing project" : "Add a project to your portfolio"}
        dirty={isDirty}
        saving={saving}
        onClose={closeEditor}
        onSubmit={submit}
        saveLabel={editor.id ? "Save changes" : "Create project"}
        preview={preview}
      >
        <div className="space-y-5">
          <EditorSection title="Details">
            <Field label="Project name" required>
              <Input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Fotosfolio" className="h-11 text-base font-medium" required autoFocus={!editor.id} />
            </Field>
            <Field label="Highlights" hint="Two or three short points about what you built and the impact. Each becomes a bullet.">
              {() => <BulletEditor value={draft.description} onChange={(v) => set("description", v)} placeholder="Built a cloud platform for 2,000+ photographers…" />}
            </Field>
            {draft.title.trim() && (projectLine({ ...draft }) !== (points(draft)[0] || "") || featureCopy(draft)) && (
              <div className="rounded-lg border border-warning/30 bg-warning/[0.07] px-3.5 py-3 text-xs leading-relaxed text-foreground/80">
                {featureCopy(draft)
                  ? "This is one of the three showcase projects. Its tagline and facts on the front page are written in src/lib/copy.js; your highlights appear when someone opens the project."
                  : "On the front page this project's one-line summary comes from src/lib/copy.js, not the first highlight. The full list shows when someone opens the project."}
              </div>
            )}
            <Field label="Tech stack" hint="Press Enter or comma after each one. Most important first.">
              {(id) => <TagInput id={id} value={draft.tags} onChange={(v) => set("tags", v)} suggestions={allTags} />}
            </Field>
          </EditorSection>

          <EditorSection title="Cover image" description="A screenshot of the product. Cropped to 2:1 to match the site.">
            <ImageField
              value={draft.image_url}
              file={imageFile}
              onFileChange={setImageFile}
              onRemove={() => set("image_url", null)}
              aspect={2}
              maxWidth={1600}
              fallback={!draft.image_url ? getProjectImage(draft.title, null) : null}
            />
          </EditorSection>

          <EditorSection title="Links">
            <Field label="Live site" optional>
              <LinkInput icon={ExternalLink} value={draft.live_url} onChange={(v) => set("live_url", v)} placeholder="https://example.com" />
            </Field>
            <Field label="Source code" optional>
              <LinkInput icon={Github} value={draft.github_url} onChange={(v) => set("github_url", v)} placeholder="https://github.com/you/repo" />
            </Field>
          </EditorSection>

          <EditorSection title="Visibility">
            <div className="-my-1 divide-y divide-border">
              {canHide ? (
                <Switch className="py-3" checked={draft.active} onChange={(v) => set("active", v)} label="Show on portfolio" description="Turn off to keep it here as a draft." />
              ) : (
                <div className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">Show on portfolio</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Hiding projects needs a one-time database update.</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setSetupOpen(true)}>Set up</Button>
                </div>
              )}
              <Switch className="py-3" checked={draft.featured} onChange={(v) => set("featured", v)} label="Featured" description="Marks it as a key project. The CV generator uses this." />
            </div>
          </EditorSection>
        </div>
      </EditorShell>

      <Modal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        icon={EyeOff}
        title="Turn on hiding projects"
        description="Your database has no place to store whether a project is hidden yet, so nothing was changed. Run this once and the toggle starts working."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSetupOpen(false)}>Close</Button>
            <Button icon={Copy} onClick={() => navigator.clipboard.writeText(VISIBILITY_SQL).then(() => toast("SQL copied"))}>Copy SQL</Button>
          </>
        }
      >
        <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Open your Supabase project → <span className="font-medium text-foreground">SQL Editor</span>.</li>
          <li>Paste this and press <span className="font-medium text-foreground">Run</span>.</li>
          <li>Come back and reload this page.</li>
        </ol>
        <pre className="whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/60 p-3 text-xs leading-relaxed text-foreground">{VISIBILITY_SQL}</pre>
      </Modal>

      <JsonAssistant
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        title="AI project import"
        description="Draft a project from a README or rough notes using any AI chat."
        copyText={AI_PROMPT}
        copyLabel="Copy AI prompt"
        onApply={(p) => {
          setJsonOpen(false);
          openEditor(null, fromJson(p));
          toast("Draft ready — review it, then create.", "info");
        }}
      />
    </div>
  );
}
