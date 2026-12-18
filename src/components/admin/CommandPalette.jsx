import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, ExternalLink, LogOut, Moon, Search, Sun } from "lucide-react";
import { cn } from "../../lib/utils";
import { NAV_ITEMS } from "./Sidebar";
import { useTheme } from "../../hooks/useTheme";

/** ⌘K / Ctrl+K: jump to any screen or run a quick action from the keyboard. */
export default function CommandPalette({ open, onClose, onNavigate, logout }) {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef(null);
  const list = useRef(null);

  const commands = useMemo(
    () => [
      ...NAV_ITEMS.map((item) => ({ id: item.key, group: "Go to", label: item.label, hint: item.description, icon: item.icon, run: () => onNavigate(item.key) })),
      { id: "theme", group: "Actions", label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode", icon: theme === "dark" ? Sun : Moon, run: toggleTheme },
      { id: "site", group: "Actions", label: "Open live site", icon: ExternalLink, run: () => window.open("/", "_blank", "noopener") },
      { id: "logout", group: "Actions", label: "Sign out", icon: LogOut, run: logout },
    ],
    [onNavigate, theme, toggleTheme, logout],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint || ""}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      setTimeout(() => input.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    list.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const run = (cmd) => {
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(results.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); run(results[index]); }
    else if (e.key === "Escape") onClose();
  };

  let lastGroup = null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[65] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover shadow-pop"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="w-[18px] h-[18px] text-muted-foreground flex-shrink-0" />
              <input
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search screens and actions…"
                className="h-14 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground outline-none"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-list"
                aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
              />
              <kbd className="hidden sm:inline-flex h-6 items-center rounded-md border border-border bg-muted px-1.5 text-[11px] font-medium text-muted-foreground">Esc</kbd>
            </div>
            <div ref={list} id="command-list" role="listbox" className="max-h-[360px] overflow-y-auto admin-scroll p-2">
              {results.length === 0 && <p className="px-3 py-10 text-center text-sm text-muted-foreground">No results for “{query}”</p>}
              {results.map((cmd, i) => {
                const header = cmd.group !== lastGroup ? cmd.group : null;
                lastGroup = cmd.group;
                const Icon = cmd.icon;
                return (
                  <React.Fragment key={cmd.id}>
                    {header && <p className="px-3 pt-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">{header}</p>}
                    <button
                      id={`cmd-${cmd.id}`}
                      type="button"
                      role="option"
                      aria-selected={i === index}
                      data-index={i}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => run(cmd)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                        i === index ? "bg-accent text-accent-foreground" : "text-foreground",
                      )}
                    >
                      <Icon className={cn("w-[18px] h-[18px] flex-shrink-0", i === index ? "text-primary" : "text-muted-foreground")} />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium truncate">{cmd.label}</span>
                        {cmd.hint && <span className="block text-xs text-muted-foreground truncate">{cmd.hint}</span>}
                      </span>
                      {i === index && <CornerDownLeft className="w-4 h-4 text-muted-foreground" />}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
