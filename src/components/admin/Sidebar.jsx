import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  PiSquaresFourDuotone, PiTrayDuotone, PiSparkleDuotone, PiIdentificationCardDuotone,
  PiFolderNotchOpenDuotone, PiHandshakeDuotone, PiBriefcaseDuotone, PiStackDuotone,
  PiQuotesDuotone, PiReadCvLogoDuotone, PiSidebarSimpleDuotone, PiSignOutDuotone,
  PiArrowSquareOutDuotone, PiMoonDuotone, PiSunDuotone, PiCommandDuotone, PiCaretUpDownBold,
} from "react-icons/pi";
import { cn } from "../../lib/utils";
import { Kbd, MenuItem, MenuSeparator, Popover } from "./adminUI";
import { useTheme } from "../../hooks/useTheme";

export const NAV_GROUPS = [
  {
    label: "General",
    items: [
      { key: "analytics", label: "Overview", icon: PiSquaresFourDuotone, description: "Traffic and content at a glance" },
      { key: "messages", label: "Messages", icon: PiTrayDuotone, description: "Contact form inquiries" },
    ],
  },
  {
    label: "Content",
    items: [
      { key: "hero", label: "Hero", icon: PiSparkleDuotone, description: "Name, title and intro" },
      { key: "about", label: "About", icon: PiIdentificationCardDuotone, description: "Bio and stats" },
      { key: "projects", label: "Projects", icon: PiFolderNotchOpenDuotone, description: "Portfolio work" },
      { key: "services", label: "Services", icon: PiHandshakeDuotone, description: "What you offer" },
      { key: "timeline", label: "Experience", icon: PiBriefcaseDuotone, description: "Work and education" },
      { key: "skills", label: "Skills", icon: PiStackDuotone, description: "Technologies" },
      { key: "testimonials", label: "Testimonials", icon: PiQuotesDuotone, description: "Client feedback" },
    ],
  },
  {
    label: "Tools",
    items: [{ key: "cv", label: "CV & letters", icon: PiReadCvLogoDuotone, description: "Tailor your CV and cover letter to a job" }],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/** PK monogram from the public site, with the marigold sun in the P. */
export function AdminLogo({ className }) {
  return (
    <div className={cn("flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[10px] bg-foreground text-background", className)}>
      <svg viewBox="0 0 106 64" className="w-[20px]" aria-hidden="true">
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
        "group relative flex w-full items-center gap-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed ? "h-10 justify-center" : "h-9 px-2.5",
        active
          ? "bg-card text-foreground shadow-soft ring-1 ring-border"
          : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.04]",
      )}
    >
      <Icon className={cn("flex-shrink-0 transition-colors", collapsed ? "h-[22px] w-[22px]" : "h-5 w-5", active ? "text-primary" : "group-hover:text-foreground")} />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {badge > 0 &&
        (collapsed ? (
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-sidebar" />
        ) : (
          <span className="ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary/10 px-1.5 text-[11px] font-semibold text-primary tabular-nums">
            {badge}
          </span>
        ))}
    </button>
  );
}

function UserMenu({ collapsed, userEmail, logout, onOpenPalette }) {
  const { theme, toggleTheme } = useTheme();
  const initial = (userEmail || "A")[0].toUpperCase();
  return (
    <Popover
      side="top"
      align="left"
      className={cn("w-64", collapsed && "left-0")}
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label="Account menu"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg transition-colors hover:bg-foreground/[0.04] dark:hover:bg-white/[0.04]",
            collapsed ? "h-10 justify-center" : "p-1.5",
            open && "bg-foreground/[0.04] dark:bg-white/[0.04]",
          )}
        >
          <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#8b5cf6] text-xs font-semibold text-white">
            {initial}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-[13px] font-medium text-foreground">Prashant</span>
                <span className="block truncate text-[11px] text-muted-foreground">{userEmail || "Administrator"}</span>
              </span>
              <PiCaretUpDownBold className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
            </>
          )}
        </button>
      )}
    >
      <div className="px-2.5 pb-2 pt-1.5">
        <p className="text-sm font-medium text-foreground">Signed in</p>
        <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
      </div>
      <MenuSeparator />
      <MenuItem icon={PiArrowSquareOutDuotone} as="a" href="/" target="_blank" rel="noopener noreferrer">View live site</MenuItem>
      <MenuItem icon={theme === "dark" ? PiSunDuotone : PiMoonDuotone} onClick={toggleTheme}>
        {theme === "dark" ? "Light mode" : "Dark mode"}
      </MenuItem>
      <MenuItem icon={PiCommandDuotone} onClick={onOpenPalette} hint="⌘K">Command menu</MenuItem>
      <MenuSeparator />
      <MenuItem icon={PiSignOutDuotone} tone="danger" onClick={logout}>Sign out</MenuItem>
    </Popover>
  );
}

function SidebarContent({ tab, onNavigate, unreadCount, logout, collapsed, onToggleCollapse, userEmail, onOpenPalette }) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand + collapse */}
      <div className={cn("flex h-14 flex-shrink-0 items-center", collapsed ? "justify-center px-2" : "gap-2.5 pl-4 pr-2")}>
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="group relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-foreground/[0.04] dark:hover:bg-white/[0.04]"
            aria-label="Expand sidebar"
            title="Expand sidebar (⌘B)"
          >
            <AdminLogo className="transition-opacity group-hover:opacity-0" />
            <PiSidebarSimpleDuotone className="absolute h-5 w-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ) : (
          <>
            <AdminLogo />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[15px] font-semibold leading-tight text-foreground">Portfolio</p>
              <p className="text-[11px] leading-tight text-muted-foreground">Content studio</p>
            </div>
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar (⌘B)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.04]"
              >
                <PiSidebarSimpleDuotone className="h-5 w-5" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Search */}
      <div className={cn("pb-2", collapsed ? "px-2" : "px-3")}>
        <button
          type="button"
          onClick={onOpenPalette}
          title={collapsed ? "Search (⌘K)" : undefined}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border border-border bg-card text-[13px] text-muted-foreground shadow-soft transition-colors hover:text-foreground",
            collapsed ? "h-10 justify-center" : "h-9 px-2.5",
          )}
        >
          <PiCommandDuotone className="h-4 w-4 flex-shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Jump to…</span>
              <Kbd>⌘K</Kbd>
            </>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 overflow-y-auto admin-scroll py-2", collapsed ? "px-2" : "px-3")} aria-label="Admin">
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.label} className="mb-4 last:mb-0">
            {collapsed
              ? gi > 0 && <div className="mx-auto mb-3 h-px w-6 bg-border" />
              : <p className="px-2.5 pb-1 text-[11px] font-medium text-muted-foreground/70">{group.label}</p>}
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

      {/* Account */}
      <div className={cn("flex-shrink-0 p-2", collapsed && "px-2")}>
        <UserMenu collapsed={collapsed} userEmail={userEmail} logout={logout} onOpenPalette={onOpenPalette} />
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
          "hidden lg:block fixed inset-y-0 left-0 z-30 bg-sidebar transition-[width] duration-200 ease-out",
          collapsed ? "w-[64px]" : "w-[240px]",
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
              className="absolute inset-y-0 left-0 w-[272px] max-w-[85vw] bg-sidebar shadow-pop"
            >
              <SidebarContent
                {...props}
                collapsed={false}
                onNavigate={(key) => { onNavigate(key); onMobileClose(); }}
                onOpenPalette={() => { onMobileClose(); props.onOpenPalette?.(); }}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
