import { useQueryClient } from "@tanstack/react-query";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ChevronRight, Menu, MoreHorizontal, RotateCcw, Search } from "lucide-react";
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
import {
  AdminThemeToggle, ConfirmProvider, MenuItem, Popover, ToastProvider, useConfirm, useToast,
} from "../components/admin/adminUI";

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
  useReorderMutation,
} from "../hooks/useAdminData";

const TAB_LABELS = Object.fromEntries(NAV_ITEMS.map((i) => [i.key, i.label]));
const COLLAPSE_KEY = "admin-sidebar-collapsed";
const CONTENT_TABLES = ["projects", "services", "timeline", "skills", "testimonials"];
const NONE = []; // stable empty list while a query loads
const EDITOR_PAGES = ["hero", "about"]; // these fill the panel with their own editor

// Older databases have no projects.active column yet (see scripts/sql/phase13_project_visibility.sql).
const isMissingActiveColumn = (err) => /'?active'?/.test(err?.message || "") && /column|schema cache/i.test(err?.message || "");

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

function AdminApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSE_KEY) === "1"; } catch { return false; }
  });
  const [mobileNav, setMobileNav] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [analyticsRangeDays, setAnalyticsRangeDays] = useState(30);

  const pathSegment = location.pathname.split("/")[2] || "";
  const tab = TAB_LABELS[pathSegment] ? pathSegment : "analytics";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user?.email || ""));
  }, []);

  useEffect(() => {
    try { localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0"); } catch {}
  }, [collapsed]);

  useEffect(() => { document.title = `${TAB_LABELS[tab]} · Admin`; }, [tab]);

  // ⌘K opens the command menu, ⌘B collapses the sidebar.
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (k === "b" && !e.target.closest?.("input, textarea, [contenteditable]")) { e.preventDefault(); setCollapsed((c) => !c); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ----------------------------- data ----------------------------- */

  const projectsQ = useProjectsQuery();
  const testimonialsQ = useTestimonialsQuery();
  const timelineQ = useTimelineQuery();
  const skillsQ = useSkillsQuery();
  const servicesQ = useServicesQuery();
  const profileQ = useProfileQuery();
  const messagesQ = useMessagesQuery();
  const liveQuery = useLiveVisitorsQuery();
  const analyticsQuery = useAnalyticsQuery(analyticsRangeDays);
  const analytics = analyticsQuery.data || {};

  const projects = projectsQ.data ?? NONE;
  const testimonials = testimonialsQ.data ?? NONE;
  const timeline = timelineQ.data ?? NONE;
  const skills = skillsQ.data ?? NONE;
  const services = servicesQ.data ?? NONE;
  const messages = messagesQ.data ?? NONE;
  const profile = profileQ.data;

  const unreadCount = messages.filter((m) => !m.read).length;

  const queryClient = useQueryClient();
  const reportError = useCallback((err) => toast(err?.message || "Something went wrong.", "error"), [toast]);
  const table = CONTENT_TABLES.includes(tab) ? tab : "services";

  const saveProjectMutation = useSaveProjectMutation(null, (err) => !isMissingActiveColumn(err) && reportError(err));
  const deleteProjectMutation = useDeleteProjectMutation(() => toast("Project deleted"), reportError);
  const saveSimpleMutation = useSaveSimpleMutation(table, null, reportError);
  const deleteSimpleMutation = useDeleteSimpleMutation(table, () => toast("Deleted"), reportError);
  const reorderMutation = useReorderMutation(table, reportError);
  const saveProfileMutation = useSaveProfileMutation(null, reportError);
  const markMessageReadMutation = useMarkMessageReadMutation(null, reportError);
  const resetToDefaultsMutation = useResetToDefaultsMutation(() => toast("Content reset to defaults"), reportError);

  /** Uploads to the public `portfolio` bucket in Supabase Storage and returns the URL. */
  const uploadImage = useCallback(async (file, folder) => {
    const ext = (file.name.split(".").pop() || "webp").toLowerCase();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) throw error;
    return supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
  }, []);

  /** Shared create/update/delete/reorder for the content tables. Resolves true on success. */
  const contentApi = useMemo(() => ({
    async save(id, payload) {
      try {
        if (table === "projects") {
          try {
            await saveProjectMutation.mutateAsync({ id, payload });
          } catch (err) {
            if (!isMissingActiveColumn(err) || !("active" in payload)) throw err;
            const { active, ...rest } = payload;
            await saveProjectMutation.mutateAsync({ id, payload: rest });
            toast("Saved. Hiding projects needs a one-time database update: run scripts/sql/phase13_project_visibility.sql.", "warning");
          }
        } else {
          await saveSimpleMutation.mutateAsync({ id, payload });
        }
        return true;
      } catch {
        return false; // already reported by the mutation
      }
    },
    /** Quick toggles from a list: the row changes at once, and goes back if the save fails. */
    async patch(id, patch) {
      const key = [table];
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (list) => list?.map((r) => (r.id === id ? { ...r, ...patch } : r)));
      try {
        await (table === "projects" ? saveProjectMutation : saveSimpleMutation).mutateAsync({ id, payload: patch });
        return true;
      } catch (err) {
        queryClient.setQueryData(key, previous);
        if (isMissingActiveColumn(err)) toast("Couldn't change visibility: the database needs a one-time update first.", "error");
        return false;
      }
    },
    async remove(id, name) {
      const ok = await confirm({
        title: `Delete ${name ? `“${name}”` : "this item"}?`,
        description: "It will be removed from your portfolio straight away. This can't be undone.",
        confirmLabel: "Delete",
      });
      if (!ok) return false;
      if (table === "projects") deleteProjectMutation.mutate(id);
      else deleteSimpleMutation.mutate(id);
      return true;
    },
    reorder(ids) {
      reorderMutation.mutate(ids);
    },
    async upload(file, folder) {
      try {
        return await uploadImage(file, folder);
      } catch (err) {
        toast(`Image upload failed: ${err.message}`, "error");
        throw err;
      }
    },
    saving: saveProjectMutation.isPending || saveSimpleMutation.isPending,
  }), [table, queryClient, saveProjectMutation, saveSimpleMutation, deleteProjectMutation, deleteSimpleMutation, reorderMutation, uploadImage, confirm, toast]);

  const saveProfile = useCallback(async (payload) => {
    try {
      await saveProfileMutation.mutateAsync({ id: profile?.id, payload });
      return true;
    } catch {
      return false;
    }
  }, [saveProfileMutation, profile?.id]);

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
    if (location.pathname === "/admin" || location.pathname === "/admin/") navigate("/admin/analytics", { replace: true });
  }, [location.pathname, navigate]);

  const isEditorPage = EDITOR_PAGES.includes(tab);

  return (
    <div className="min-h-screen bg-sidebar text-foreground">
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
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={goTo} logout={logout} />

      <div className={cn("transition-[padding] duration-200 ease-out lg:py-2 lg:pr-2", collapsed ? "lg:pl-[64px]" : "lg:pl-[240px]")}>
        {/* Content panel, inset from the window like a browser tab */}
        <div className="flex h-screen flex-col overflow-hidden bg-background lg:h-[calc(100vh-16px)] lg:rounded-2xl lg:border lg:border-border lg:shadow-soft">
          {/* Top bar */}
          <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-border px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              aria-label="Open navigation"
              className="lg:hidden -ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden text-muted-foreground sm:inline">
                {NAV_ITEMS.find((i) => i.key === tab) && (["hero", "about", "projects", "services", "timeline", "skills", "testimonials"].includes(tab) ? "Content" : tab === "cv" ? "Tools" : "General")}
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" />
              <span className="truncate font-medium text-foreground">{TAB_LABELS[tab]}</span>
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>
              <AdminThemeToggle />
              <Popover
                trigger={({ toggle, open }) => (
                  <button
                    type="button"
                    onClick={toggle}
                    aria-label="More actions"
                    aria-expanded={open}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <MoreHorizontal className="h-[18px] w-[18px]" />
                  </button>
                )}
              >
                <MenuItem icon={RotateCcw} tone="danger" onClick={handleResetDefaults}>Reset content to defaults</MenuItem>
              </Popover>
            </div>
          </header>

          {/* Screen */}
          <main className={cn("min-h-0 flex-1", isEditorPage ? "overflow-hidden" : "overflow-y-auto admin-scroll")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className={cn(
                  isEditorPage ? "h-full" : "mx-auto w-full px-4 py-6 sm:px-6 lg:px-10 lg:py-8",
                  !isEditorPage && (tab === "cv" || tab === "messages" ? "max-w-[1400px]" : "max-w-6xl"),
                )}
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
                    counts={{ projects: projects.length, skills: skills.length, testimonials: testimonials.length, unread: unreadCount, messages: messages.length }}
                    recentMessages={messages.slice(0, 4)}
                    onNavigate={goTo}
                  />
                )}

                {tab === "hero" && <HeroTab profile={profile} loading={profileQ.isLoading} saveProfile={saveProfile} saving={saveProfileMutation.isPending} />}
                {tab === "about" && (
                  <AboutTab profile={profile} loading={profileQ.isLoading} saveProfile={saveProfile} saving={saveProfileMutation.isPending} projectsCount={projects.length} />
                )}

                {tab === "projects" && <ProjectsTab rows={projects} loading={projectsQ.isLoading} api={contentApi} />}
                {tab === "services" && <ServicesTab rows={services} loading={servicesQ.isLoading} api={contentApi} />}
                {tab === "timeline" && <TimelineTab rows={timeline} loading={timelineQ.isLoading} api={contentApi} />}
                {tab === "skills" && <SkillsTab rows={skills} loading={skillsQ.isLoading} api={contentApi} projects={projects} />}
                {tab === "testimonials" && <TestimonialsTab rows={testimonials} loading={testimonialsQ.isLoading} api={contentApi} />}

                {tab === "messages" && (
                  <MessagesTab messages={messages} messageLoading={messagesQ.isLoading} markMessageRead={(id) => markMessageReadMutation.mutate(id)} />
                )}

                {tab === "cv" && <CVTab profile={profile} skills={skills} timeline={timeline} projects={projects} services={services} />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
