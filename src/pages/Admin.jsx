import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ChevronRight, Command, Menu, MoreHorizontal, RotateCcw, Search } from "lucide-react";
import { supabase } from "../lib/supabase";
import { cn } from "../lib/utils";

import Sidebar, { NAV_ITEMS } from "../components/admin/Sidebar";
import CommandPalette from "../components/admin/CommandPalette";
import AnalyticsTab from "../components/admin/AnalyticsTab";
import ProjectsTab from "../components/admin/ProjectsTab";
import TestimonialsTab from "../components/admin/TestimonialsTab";
import TimelineTab from "../components/admin/TimelineTab";
import SkillsTab from "../components/admin/SkillsTab";
import ServicesTab from "../components/admin/ServicesTab";
import MessagesTab from "../components/admin/MessagesTab";
import HeroTab from "../components/admin/HeroTab";
import AboutTab from "../components/admin/AboutTab";
import CVTab from "../components/admin/CVTab";
import { AdminThemeToggle, ConfirmProvider, ToastProvider, useConfirm, useToast } from "../components/admin/adminUI";

import {
  useProjectsQuery,
  useSaveProjectMutation,
  useDeleteProjectMutation,
  useTestimonialsQuery,
  useTimelineQuery,
  useSkillsQuery,
  useServicesQuery,
  useSaveSimpleMutation,
  useDeleteSimpleMutation,
  useProfileQuery,
  useSaveProfileMutation,
  useMessagesQuery,
  useMarkMessageReadMutation,
  useResetToDefaultsMutation,
  useLiveVisitorsQuery,
  useAnalyticsQuery,
} from "../hooks/useAdminData";

const TAB_LABELS = Object.fromEntries(NAV_ITEMS.map((i) => [i.key, i.label]));
const COLLAPSE_KEY = "admin-sidebar-collapsed";

const EMPTY_PROJECT = { title: "", description: "", tags: "", live_url: "", github_url: "", featured: false, display_order: 0, active: true };
const EMPTY_TESTIMONIAL = { name: "", role: "", company: "", content: "", rating: 5, display_order: 0, active: true };
const EMPTY_TIMELINE = { year: "", title: "", company: "", description: "", type: "work", display_order: 0 };
const EMPTY_SKILL = { name: "", category: "", proficiency: 80, description: "", display_order: 0 };
const EMPTY_SERVICE = { title: "", description: "", icon: "Code", display_order: 0 };

export default function Admin() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ConfirmProvider>
          <AdminApp />
        </ConfirmProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

function MoreMenu({ onReset }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="More actions"
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MoreHorizontal className="w-[18px] h-[18px]" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-border bg-popover p-1.5 shadow-pop"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => { setOpen(false); onReset(); }}
              className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-destructive/10 transition-colors group"
            >
              <RotateCcw className="w-4 h-4 mt-0.5 text-destructive" />
              <span>
                <span className="block text-sm font-medium text-destructive">Reset to defaults</span>
                <span className="block text-xs text-muted-foreground">Replace all CMS content with the original data</span>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AdminApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const confirm = useConfirm();

  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSE_KEY) === "1"; } catch { return false; }
  });
  const [mobileNav, setMobileNav] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const [analyticsRangeDays, setAnalyticsRangeDays] = useState(30);

  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [projectImageFile, setProjectImageFile] = useState(null);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [savingProject, setSavingProject] = useState(false);

  const [testimonialForm, setTestimonialForm] = useState(EMPTY_TESTIMONIAL);
  const [editingTestimonialId, setEditingTestimonialId] = useState(null);

  const [timelineForm, setTimelineForm] = useState(EMPTY_TIMELINE);
  const [editingTimelineId, setEditingTimelineId] = useState(null);

  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [editingSkillId, setEditingSkillId] = useState(null);

  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const pathSegment = location.pathname.split("/")[2] || "";
  const tab = TAB_LABELS[pathSegment] ? pathSegment : "analytics";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user?.email || ""));
  }, []);

  useEffect(() => {
    try { localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0"); } catch {}
  }, [collapsed]);

  useEffect(() => {
    document.title = `${TAB_LABELS[tab]} · Admin`;
  }, [tab]);

  // ⌘K / Ctrl+K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Data
  const { data: projects = [], isLoading: projectLoading } = useProjectsQuery();
  const { data: testimonials = [], isLoading: testimonialsLoading } = useTestimonialsQuery();
  const { data: timeline = [], isLoading: timelineLoading } = useTimelineQuery();
  const { data: skills = [], isLoading: skillsLoading } = useSkillsQuery();
  const { data: services = [], isLoading: servicesLoading } = useServicesQuery();
  const { data: profile, isLoading: profileLoading } = useProfileQuery();
  const { data: messages = [], isLoading: messageLoading } = useMessagesQuery();
  const liveQuery = useLiveVisitorsQuery();
  const analyticsQuery = useAnalyticsQuery(analyticsRangeDays);
  const analytics = analyticsQuery.data || {};

  const unreadCount = useMemo(() => messages.filter((m) => !m.read).length, [messages]);

  // Mutations
  const saveProjectMutation = useSaveProjectMutation(
    () => showToast(editingProjectId ? "Project updated" : "Project created"),
    (err) => showToast(err.message || "Failed to save project.", "error"),
  );
  const deleteProjectMutation = useDeleteProjectMutation(
    () => showToast("Project deleted"),
    (err) => showToast(err.message, "error"),
  );
  const saveSimpleMutation = useSaveSimpleMutation(
    tab,
    () => showToast(`${TAB_LABELS[tab] || tab} saved`),
    (err) => showToast(err.message || "Failed to save.", "error"),
  );
  const deleteSimpleMutation = useDeleteSimpleMutation(
    tab,
    () => showToast("Item deleted"),
    (err) => showToast(err.message, "error"),
  );
  const saveProfileMutation = useSaveProfileMutation(
    () => showToast("Changes saved"),
    (err) => showToast(err.message || "Failed to save profile.", "error"),
  );
  const markMessageReadMutation = useMarkMessageReadMutation(
    () => {},
    (err) => showToast(err.message, "error"),
  );
  const resetToDefaultsMutation = useResetToDefaultsMutation(
    () => showToast("Content reset to defaults"),
    (err) => showToast(err.message || "Reset failed.", "error"),
  );

  const uploadImage = async (file) => {
    const path = `projects/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
    return data.publicUrl;
  };

  const resetProjectForm = () => {
    setProjectForm(EMPTY_PROJECT);
    setProjectImageFile(null);
    setEditingProjectId(null);
  };

  /** Resolves true when the project was saved. */
  const handleSaveProject = async (e, directPayload = null) => {
    e?.preventDefault();
    setSavingProject(true);
    try {
      let payload;
      if (directPayload) {
        payload = directPayload;
      } else {
        const tagsArray = typeof projectForm.tags === "string"
          ? projectForm.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : projectForm.tags;
        payload = {
          title: projectForm.title,
          description: projectForm.description,
          tags: tagsArray,
          live_url: projectForm.live_url || null,
          github_url: projectForm.github_url || null,
          featured: Boolean(projectForm.featured),
          display_order: Number(projectForm.display_order) || 0,
          active: projectForm.active !== undefined ? Boolean(projectForm.active) : true,
        };
      }
      if (projectImageFile) {
        try {
          payload.image_url = await uploadImage(projectImageFile);
        } catch (err) {
          showToast(`Image upload failed: ${err.message}`, "error");
          return false;
        }
      }
      await saveProjectMutation.mutateAsync({ id: directPayload ? null : editingProjectId, payload });
      resetProjectForm();
      return true;
    } catch {
      return false; // the mutation's onError has already shown the message
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id) => {
    const project = projects.find((p) => p.id === id);
    const ok = await confirm({
      title: "Delete project?",
      description: `“${project?.title || "This project"}” will be removed from your portfolio. This can't be undone.`,
      confirmLabel: "Delete project",
    });
    if (ok) deleteProjectMutation.mutate(id);
  };

  const handleSaveSimple = async (table, id, payload, reset) => {
    await saveSimpleMutation.mutateAsync({ id, payload });
    reset();
  };

  const handleDeleteSimple = async (table, id) => {
    const ok = await confirm({
      title: "Delete this item?",
      description: "It will be removed from your portfolio straight away. This can't be undone.",
      confirmLabel: "Delete",
    });
    if (ok) deleteSimpleMutation.mutate(id);
  };

  const handleResetDefaults = async () => {
    const ok = await confirm({
      title: "Reset all content?",
      description: "Every project, service, skill, timeline entry and testimonial will be replaced with the original defaults. Your edits will be lost.",
      confirmLabel: "Reset everything",
    });
    if (ok) resetToDefaultsMutation.mutate();
  };

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }, []);

  const goTo = useCallback((key) => navigate(`/admin/${key}`), [navigate]);

  useEffect(() => {
    if (location.pathname === "/admin" || location.pathname === "/admin/") {
      navigate("/admin/analytics", { replace: true });
    }
  }, [location.pathname, navigate]);

  const saveProfile = (payload) => saveProfileMutation.mutateAsync({ id: profile?.id, payload });
  const simpleSaving = saveSimpleMutation.isPending;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        tab={tab}
        onNavigate={goTo}
        unreadCount={unreadCount}
        logout={logout}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileNav}
        onMobileClose={() => setMobileNav(false)}
        userEmail={userEmail}
      />

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={goTo} logout={logout} />

      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200 ease-out", collapsed ? "lg:pl-[68px]" : "lg:pl-[248px]")}>
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
            className="lg:hidden -ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
            <span className="hidden sm:inline text-muted-foreground">Admin</span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-muted-foreground/60" />
            <span className="font-medium text-foreground truncate">{TAB_LABELS[tab]}</span>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:inline-flex h-9 w-60 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground shadow-soft hover:border-muted-foreground/30 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span className="flex-1 text-left">Search…</span>
              <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium">
                <Command className="w-3 h-3" />K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <AdminThemeToggle />
            <MoreMenu onReset={handleResetDefaults} />
          </div>
        </header>

        {/* Screen */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={cn("mx-auto w-full", tab === "cv" || tab === "messages" ? "max-w-[1400px]" : "max-w-6xl")}
            >
              {tab === "analytics" && (
                <AnalyticsTab
                  rangeDays={analyticsRangeDays}
                  setRangeDays={setAnalyticsRangeDays}
                  onRefresh={() => { analyticsQuery.refetch(); liveQuery.refetch(); }}
                  refreshing={analyticsQuery.isFetching}
                  error={analyticsQuery.error ? analyticsQuery.error.message : ""}
                  loading={analyticsQuery.isLoading}
                  totalViews={analytics.totalViews || 0}
                  uniqueVisitors={analytics.uniqueVisitors || 0}
                  liveVisitors={liveQuery.data || 0}
                  dailyViews={analytics.dailyViews || []}
                  topPages={analytics.topPages || []}
                  counts={{
                    projects: projects.length,
                    skills: skills.length,
                    testimonials: testimonials.length,
                    unread: unreadCount,
                    messages: messages.length,
                  }}
                  recentMessages={messages.slice(0, 4)}
                  onNavigate={goTo}
                />
              )}

              {tab === "hero" && <HeroTab profile={profile} loading={profileLoading} saveProfile={saveProfile} saving={saveProfileMutation.isPending} />}

              {tab === "about" && (
                <AboutTab profile={profile} loading={profileLoading} saveProfile={saveProfile} saving={saveProfileMutation.isPending} projectsCount={projects.length} />
              )}

              {tab === "services" && (
                <ServicesTab
                  services={services}
                  loading={servicesLoading}
                  serviceForm={serviceForm}
                  setServiceForm={setServiceForm}
                  emptyForm={EMPTY_SERVICE}
                  editingServiceId={editingServiceId}
                  setEditingServiceId={setEditingServiceId}
                  saveSimple={handleSaveSimple}
                  deleteSimple={handleDeleteSimple}
                  saving={simpleSaving}
                />
              )}

              {tab === "projects" && (
                <ProjectsTab
                  projects={projects}
                  projectLoading={projectLoading}
                  projectForm={projectForm}
                  setProjectForm={setProjectForm}
                  projectImageFile={projectImageFile}
                  setProjectImageFile={setProjectImageFile}
                  editingProjectId={editingProjectId}
                  setEditingProjectId={setEditingProjectId}
                  resetProjectForm={resetProjectForm}
                  saveProject={handleSaveProject}
                  deleteProject={handleDeleteProject}
                  saving={savingProject}
                />
              )}

              {tab === "timeline" && (
                <TimelineTab
                  timeline={timeline}
                  loading={timelineLoading}
                  timelineForm={timelineForm}
                  setTimelineForm={setTimelineForm}
                  emptyForm={EMPTY_TIMELINE}
                  editingTimelineId={editingTimelineId}
                  setEditingTimelineId={setEditingTimelineId}
                  saveSimple={handleSaveSimple}
                  deleteSimple={handleDeleteSimple}
                  saving={simpleSaving}
                />
              )}

              {tab === "skills" && (
                <SkillsTab
                  skills={skills}
                  loading={skillsLoading}
                  skillForm={skillForm}
                  setSkillForm={setSkillForm}
                  emptyForm={EMPTY_SKILL}
                  editingSkillId={editingSkillId}
                  setEditingSkillId={setEditingSkillId}
                  saveSimple={handleSaveSimple}
                  deleteSimple={handleDeleteSimple}
                  saving={simpleSaving}
                />
              )}

              {tab === "testimonials" && (
                <TestimonialsTab
                  testimonials={testimonials}
                  loading={testimonialsLoading}
                  testimonialForm={testimonialForm}
                  setTestimonialForm={setTestimonialForm}
                  emptyForm={EMPTY_TESTIMONIAL}
                  editingTestimonialId={editingTestimonialId}
                  setEditingTestimonialId={setEditingTestimonialId}
                  saveSimple={handleSaveSimple}
                  deleteSimple={handleDeleteSimple}
                  saving={simpleSaving}
                />
              )}

              {tab === "messages" && (
                <MessagesTab
                  messages={messages}
                  messageLoading={messageLoading}
                  markMessageRead={(id) => markMessageReadMutation.mutate(id)}
                />
              )}

              {tab === "cv" && <CVTab profile={profile} skills={skills} timeline={timeline} projects={projects} services={services} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
