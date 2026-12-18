import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, Briefcase, Inbox, FolderKanban, MessageSquareQuote, Sparkles,
  Wrench, Layers, UserRound, LogOut, FileText, PanelLeftClose, PanelLeftOpen, ExternalLink,
} from "lucide-react";
import { cn } from "../../lib/utils";

export const NAV_GROUPS = [
  {
    label: "General",
    items: [
      { key: "analytics", label: "Overview", icon: LayoutDashboard, description: "Traffic and content at a glance" },
      { key: "messages", label: "Messages", icon: Inbox, description: "Contact form inquiries" },
    ],
  },
  {
    label: "Content",
    items: [
      { key: "hero", label: "Hero", icon: Sparkles, description: "Name, title and intro" },
      { key: "about", label: "About", icon: UserRound, description: "Bio and stats" },
      { key: "projects", label: "Projects", icon: FolderKanban, description: "Portfolio work" },
      { key: "services", label: "Services", icon: Wrench, description: "What you offer" },
      { key: "timeline", label: "Experience", icon: Briefcase, description: "Work and education" },
      { key: "skills", label: "Skills", icon: Layers, description: "Technologies" },
      { key: "testimonials", label: "Testimonials", icon: MessageSquareQuote, description: "Client feedback" },
    ],
  },
  {
    label: "Tools",
    items: [{ key: "cv", label: "CV Generator", icon: FileText, description: "Export a tailored resume" }],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/** PK monogram from the public site, with the marigold sun in the P. */
export function AdminLogo({ className }) {
  return (
    <div className={cn("flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-foreground text-background", className)}>
      <svg viewBox="0 0 106 64" className="w-[22px]" aria-hidden="true">
        <g fill="currentColor">
          <path d="M0 0h24a23 23 0 0 1 0 46h-9v18H0Z" />
          <path d="M53 0h15v64H53Z" />
          <path d="M72 30 88 0h18L88.5 32 106 64H88L72 34Z" />
        </g>
        <circle cx="24" cy="23" r="11.5" className="fill-brand" />
      </svg>
    </div>
  );
}

function NavButton({ item, active, collapsed, badge, onClick }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-lg text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed ? "h-10 justify-center" : "h-9 px-2.5",
        active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className={cn("w-[18px] h-[18px] flex-shrink-0", active ? "text-primary" : "")} />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {badge > 0 &&
        (collapsed ? (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-sidebar" />
        ) : (
          <span className="ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
            {badge}
          </span>
        ))}
    </button>
  );
}

function SidebarContent({ tab, onNavigate, unreadCount, logout, collapsed, onToggleCollapse, userEmail }) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={cn("flex h-16 items-center border-b border-border flex-shrink-0", collapsed ? "justify-center px-2" : "gap-3 px-4")}>
        <AdminLogo />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-semibold leading-tight text-foreground">Prashant</p>
            <p className="text-xs text-muted-foreground leading-tight">Portfolio CMS</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 overflow-y-auto admin-scroll py-4", collapsed ? "px-2" : "px-3")} aria-label="Admin">
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.label} className="mb-5 last:mb-0">
            {collapsed ? (
              gi > 0 && <div className="mx-auto mb-3 h-px w-6 bg-border" />
            ) : (
              <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">{group.label}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavButton
                  key={item.key}
                  item={item}
                  active={tab === item.key}
                  collapsed={collapsed}
                  badge={item.key === "messages" ? unreadCount : 0}
                  onClick={() => onNavigate(item.key)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className={cn("border-t border-border p-3 space-y-1 flex-shrink-0", collapsed && "px-2")}>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? "View live site" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
            collapsed ? "h-10 justify-center" : "h-9 px-2.5",
          )}
        >
          <ExternalLink className="w-[18px] h-[18px]" />
          {!collapsed && "View live site"}
        </a>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed ? "h-10 justify-center" : "h-9 px-2.5",
            )}
          >
            {collapsed ? <PanelLeftOpen className="w-[18px] h-[18px]" /> : <PanelLeftClose className="w-[18px] h-[18px]" />}
            {!collapsed && "Collapse"}
          </button>
        )}
        <div className={cn("mt-2 flex items-center gap-2.5 rounded-lg border border-border bg-background/60", collapsed ? "flex-col p-1.5" : "p-2")}>
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {(userEmail || "A")[0].toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground truncate">Administrator</p>
              <p className="text-[11px] text-muted-foreground truncate">{userEmail || "Signed in"}</p>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Fixed sidebar on desktop (collapsible), slide-in drawer on smaller screens. */
export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onMobileClose, onNavigate, ...props }) {
  return (
    <>
      <aside
        className={cn(
          "hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-border bg-sidebar transition-[width] duration-200 ease-out",
          collapsed ? "w-[68px]" : "w-[248px]",
        )}
      >
        <SidebarContent {...props} collapsed={collapsed} onToggleCollapse={onToggleCollapse} onNavigate={onNavigate} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onMobileClose} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="absolute inset-y-0 left-0 w-[272px] max-w-[85vw] border-r border-border bg-sidebar shadow-pop"
            >
              <SidebarContent
                {...props}
                collapsed={false}
                onNavigate={(key) => {
                  onNavigate(key);
                  onMobileClose();
                }}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
