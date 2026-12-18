import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Columns2, PenLine, X } from "lucide-react";
import { Button, Kbd, useConfirm } from "./adminUI";
import LivePreview from "./LivePreview";
import { cn } from "../../lib/utils";

const RATIO_KEY = "admin-split-ratio";
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = isMac ? "⌘" : "Ctrl";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

function StatusPill({ dirty, saving, justSaved }) {
  if (saving) return <span className="text-xs text-muted-foreground">Saving…</span>;
  if (dirty) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2 py-0.5 text-[11px] font-medium text-warning">
        <span className="h-1.5 w-1.5 rounded-full bg-current" /> Unsaved
      </span>
    );
  }
  if (justSaved) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
        <Check className="w-3 h-3" /> Saved
      </span>
    );
  }
  return null;
}

/**
 * Full editing surface for one piece of content. The form sits alone by default; the
 * Preview button splits the screen with a live, resizable preview of the real site.
 *
 * variant "overlay": a focused full-screen editor (for list items).
 * variant "embedded": fills the page (for single sections like Hero and About).
 */
export default function EditorShell({
  variant = "overlay", open = true, title, subtitle, dirty = false, saving = false, justSaved = false,
  onClose, onSubmit, onDiscard, saveLabel = "Save changes", preview, children, width = "max-w-3xl",
}) {
  const confirm = useConfirm();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [showPreview, setShowPreview] = useState(false);
  const [ratio, setRatio] = useState(() => {
    const v = Number(localStorage.getItem(RATIO_KEY));
    return v > 0.25 && v < 0.75 ? v : 0.46;
  });
  const [dragging, setDragging] = useState(false);
  const split = useRef(null);
  const formRef = useRef(null);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // Preview is opt-in every time an editor opens.
  useEffect(() => { if (open) setShowPreview(false); }, [open]);

  const requestClose = useCallback(async () => {
    if (dirtyRef.current) {
      const ok = await confirm({ title: "Discard unsaved changes?", description: "Your edits to this item will be lost.", confirmLabel: "Discard" });
      if (!ok) return;
    }
    onClose?.();
  }, [confirm, onClose]);

  // Keyboard: ⌘S saves, ⌘\ toggles preview, Esc closes (overlay only, and not over a dialog).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); formRef.current?.requestSubmit(); }
      else if (mod && e.key === "\\") { e.preventDefault(); if (preview) setShowPreview((s) => !s); }
      else if (e.key === "Escape" && variant === "overlay" && document.querySelectorAll('[aria-modal="true"]').length <= 1) requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, variant, preview, requestClose]);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!open || !dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [open, dirty]);

  useEffect(() => {
    if (!open || variant !== "overlay") return undefined;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [open, variant]);

  const startDrag = (e) => {
    e.preventDefault();
    setDragging(true);
    const rect = split.current.getBoundingClientRect();
    let latest = ratio;
    const move = (ev) => {
      latest = Math.min(0.72, Math.max(0.28, (ev.clientX - rect.left) / rect.width));
      setRatio(latest);
    };
    const up = () => {
      setDragging(false);
      try { localStorage.setItem(RATIO_KEY, String(latest)); } catch {}
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const splitting = showPreview && !!preview;
  const previewOnly = splitting && !wide;

  const header = (
    <div className={cn("flex h-14 flex-shrink-0 items-center gap-3 px-4 sm:px-5", !splitting && "border-b border-border", variant === "overlay" && "bg-card")}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-[15px] font-semibold text-foreground">{title}</h1>
          <StatusPill dirty={dirty} saving={saving} justSaved={justSaved} />
        </div>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {preview && (
          <Button
            variant={splitting ? "soft" : "secondary"}
            onClick={() => setShowPreview((s) => !s)}
            aria-pressed={splitting}
            title={`Toggle live preview (${MOD} \\)`}
            className="px-3"
          >
            {previewOnly ? <PenLine className="w-4 h-4" /> : <Columns2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{previewOnly ? "Edit" : splitting ? "Hide preview" : "Preview"}</span>
            <Kbd className="hidden xl:inline-flex">{MOD}\</Kbd>
          </Button>
        )}
        {onDiscard && dirty && (
          <Button variant="ghost" onClick={onDiscard} disabled={saving} className="hidden sm:inline-flex">Discard</Button>
        )}
        <Button type="submit" loading={saving} disabled={!dirty && variant === "embedded"} title={`Save (${MOD} S)`}>
          {saveLabel}
        </Button>
        {variant === "overlay" && (
          <>
            <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close"
              title="Close (Esc)"
              className="group flex items-center gap-1.5 rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Kbd className="hidden lg:inline-flex">Esc</Kbd>
              <X className="h-[18px] w-[18px]" />
            </button>
          </>
        )}
      </div>
    </div>
  );

  const formPane = (
    <div className={cn("h-full overflow-y-auto admin-scroll", previewOnly && "hidden")}>
      <div className={cn("mx-auto w-full px-4 py-6 sm:px-8 sm:py-8", splitting ? "max-w-2xl" : width)}>{children}</div>
    </div>
  );

  const body = (
    <form ref={formRef} onSubmit={onSubmit} className={cn("flex min-h-0 flex-col", variant === "overlay" ? "h-full" : "h-full")} noValidate={false}>
      {header}
      {splitting ? (
        <div ref={split} className={cn("flex min-h-0 flex-1 gap-0 px-2 pb-2", dragging && "select-none cursor-col-resize")}>
          {!previewOnly && (
            <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-background shadow-soft" style={{ width: `${ratio * 100}%` }}>
              {formPane}
            </div>
          )}
          {!previewOnly && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize preview"
              tabIndex={0}
              onPointerDown={startDrag}
              onDoubleClick={() => { setRatio(0.46); try { localStorage.setItem(RATIO_KEY, "0.46"); } catch {} }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") setRatio((r) => Math.max(0.28, r - 0.02));
                if (e.key === "ArrowRight") setRatio((r) => Math.min(0.72, r + 0.02));
              }}
              className="group flex w-3 flex-shrink-0 cursor-col-resize items-center justify-center outline-none"
              title="Drag to resize · double-click to reset"
            >
              <span className={cn("h-10 w-1 rounded-full transition-all", dragging ? "h-16 bg-primary" : "bg-border group-hover:h-16 group-hover:bg-muted-foreground/50 group-focus-visible:bg-primary")} />
            </div>
          )}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-soft"
          >
            <LivePreview section={preview.section} data={preview.data} itemData={preview.itemData} interactive={!dragging} />
          </motion.div>
        </div>
      ) : (
        <div className="min-h-0 flex-1">{formPane}</div>
      )}
    </form>
  );

  if (variant === "embedded") {
    return <div className={cn("flex h-full flex-col transition-colors", splitting ? "bg-muted/50" : "bg-background")}>{body}</div>;
  }

  // A pop-up over the list: the page stays visible, dimmed, behind a framed panel. The panel is
  // a centred sheet for the form, and grows to the full window when the preview opens.
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={requestClose}
            className="absolute inset-0 bg-[hsl(222_30%_8%/0.45)] backdrop-blur-[6px] dark:bg-black/60"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : "Editor"}
            layout
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ type: "spring", damping: 34, stiffness: 360 }}
            className={cn(
              "absolute inset-x-0 bottom-0 top-3 flex flex-col overflow-hidden rounded-t-2xl border border-border shadow-pop sm:inset-4 sm:rounded-2xl",
              splitting ? "bg-sidebar lg:inset-5" : "bg-background sm:left-[max(1rem,calc(50%-490px))] sm:right-[max(1rem,calc(50%-490px))] lg:top-6 lg:bottom-6",
            )}
          >
            <div className="mx-auto mt-2 h-1 w-10 flex-shrink-0 rounded-full bg-border sm:hidden" aria-hidden="true" />
            {body}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Groups related fields under a heading, as a card. */
export function EditorSection({ title, description, children, aside }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
      {(title || aside) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {aside}
        </div>
      )}
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/** Form state for an editor: the draft, what it started from, and whether they differ. */
export function useDraft(initial) {
  const [draft, setDraft] = useState(initial);
  const [base, setBase] = useState(initial);
  const dirty = JSON.stringify(draft) !== JSON.stringify(base);
  const set = useCallback((key, value) => setDraft((d) => ({ ...d, [key]: value })), []);
  const reset = useCallback((value) => { setDraft(value); setBase(value); }, []);
  return { draft, setDraft, set, reset, dirty, discard: () => setDraft(base), markSaved: () => setBase(draft) };
}

/** Object URL for a File, revoked when it changes. */
export function useObjectUrl(file) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return setUrl(null);
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url;
}

/** Shows "Saved" for a moment after a successful save. */
export function useJustSaved() {
  const [justSaved, setJustSaved] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = useCallback(() => {
    setJustSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustSaved(false), 2500);
  }, []);
  return [justSaved, flash];
}
