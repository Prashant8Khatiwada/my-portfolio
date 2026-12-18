/**
 * The admin's design system: every screen is built from these pieces so spacing,
 * colour and motion stay consistent. All colours come from the tokens in index.css,
 * so each piece works in both light and dark mode.
 */
import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, Reorder, motion, useDragControls } from "framer-motion";
import {
  AlertTriangle, Check, CheckCircle2, ClipboardCopy, Info, Loader2, Moon, Pencil, Plus,
  Search, Sun, Trash2, X, XCircle, Braces, GripVertical, EyeOff,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useTheme } from "../../hooks/useTheme";

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

const BUTTON_VARIANTS = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft",
  secondary: "bg-card text-foreground border border-border hover:bg-muted shadow-soft",
  ghost: "text-muted-foreground hover:text-foreground hover:bg-muted",
  soft: "bg-accent text-accent-foreground hover:bg-accent/70",
  danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-soft",
  "danger-ghost": "text-destructive hover:bg-destructive/10",
};

const BUTTON_SIZES = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-9 px-4 text-sm gap-2 rounded-lg",
  lg: "h-11 px-5 text-sm gap-2 rounded-xl",
  icon: "h-9 w-9 rounded-lg",
  "icon-sm": "h-8 w-8 rounded-lg",
};

export const Button = React.forwardRef(function Button(
  { variant = "primary", size = "md", icon: Icon, loading = false, className, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium whitespace-nowrap select-none transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon ? <Icon className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} /> : null}
      {children}
    </button>
  );
});

/** Small square action button for list rows. Always has an accessible label. */
export function IconAction({ icon: Icon, label, onClick, tone = "default", className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        tone === "danger" ? "hover:bg-destructive/10 hover:text-destructive" : "hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export const EditBtn = ({ onClick, label = "Edit" }) => <IconAction icon={Pencil} label={label} onClick={onClick} />;
export const DeleteBtn = ({ onClick, label = "Delete" }) => <IconAction icon={Trash2} label={label} onClick={onClick} tone="danger" />;

/* ------------------------------------------------------------------ */
/* Form controls                                                       */
/* ------------------------------------------------------------------ */

const controlBase =
  "w-full rounded-lg border border-input bg-card text-foreground text-sm placeholder:text-muted-foreground/70 shadow-soft " +
  "outline-none transition-[border-color,box-shadow] duration-150 " +
  "hover:border-muted-foreground/30 focus:border-primary focus:ring-4 focus:ring-primary/15 " +
  "disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-muted";

export const Input = React.forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(controlBase, "h-10 px-3", className)} {...props} />;
});

export const Textarea = React.forwardRef(function Textarea({ className, rows = 4, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={cn(controlBase, "px-3 py-2.5 leading-relaxed resize-y min-h-[80px]", className)} {...props} />;
});

export function Select({ className, children, ...props }) {
  return (
    <div className="relative">
      <select className={cn(controlBase, "h-10 pl-3 pr-9 appearance-none cursor-pointer", className)} {...props}>
        {children}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

/** Label + control + hint. Pass a render function to receive the generated id. */
export function Field({ label, hint, required, optional, className, children, action }) {
  const id = useId();
  const control = typeof children === "function" ? children(id) : React.isValidElement(children) ? React.cloneElement(children, { id: children.props.id || id }) : children;
  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || action) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={id} className="text-[13px] font-medium text-foreground">
              {label}
              {required && <span className="text-destructive ml-0.5">*</span>}
              {optional && <span className="ml-1.5 text-xs font-normal text-muted-foreground">Optional</span>}
            </label>
          )}
          {action}
        </div>
      )}
      {control}
      {hint && <p className="text-xs text-muted-foreground leading-relaxed">{hint}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label, description, className }) {
  const id = useId();
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      {(label || description) && (
        <label htmlFor={id} className="cursor-pointer select-none">
          {label && <span className="block text-sm font-medium text-foreground">{label}</span>}
          {description && <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={!!checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          checked ? "bg-primary" : "bg-input",
        )}
      >
        <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", className }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(controlBase, "h-9 pl-9 pr-3")}
      />
    </div>
  );
}

/** Pill-style option switcher, e.g. date ranges and filters. */
export function SegmentedControl({ options, value, onChange, className, size = "md" }) {
  return (
    <div role="radiogroup" className={cn("inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5 border border-border", className)}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative inline-flex items-center gap-1.5 rounded-md font-medium transition-colors",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-[13px]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.icon && <opt.icon className="w-3.5 h-3.5" />}
            {opt.label}
            {opt.count !== undefined && (
              <span className={cn("tabular-nums text-[11px]", active ? "text-muted-foreground" : "text-muted-foreground/70")}>{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Edits a newline-separated string as a list of bullet points. */
export function BulletEditor({ value, onChange, placeholder = "Describe an achievement…" }) {
  const bullets = value ? value.split("\n") : [""];
  const set = (next) => onChange(next.join("\n"));
  const refs = useRef([]);
  const focusAt = useRef(null);

  useEffect(() => {
    if (focusAt.current !== null) {
      refs.current[focusAt.current]?.focus();
      focusAt.current = null;
    }
  });

  return (
    <div className="space-y-2">
      {bullets.map((text, i) => (
        <div key={i} className="group flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" aria-hidden="true" />
          <Input
            ref={(el) => (refs.current[i] = el)}
            value={text}
            placeholder={placeholder}
            aria-label={`Point ${i + 1}`}
            onChange={(e) => set(bullets.map((b, j) => (j === i ? e.target.value : b)))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const next = [...bullets];
                next.splice(i + 1, 0, "");
                focusAt.current = i + 1;
                set(next);
              } else if (e.key === "Backspace" && !text && bullets.length > 1) {
                e.preventDefault();
                focusAt.current = Math.max(0, i - 1);
                set(bullets.filter((_, j) => j !== i));
              }
            }}
          />
          <IconAction
            icon={X}
            label={`Remove point ${i + 1}`}
            tone="danger"
            onClick={() => set(bullets.length > 1 ? bullets.filter((_, j) => j !== i) : [""])}
            className="flex-shrink-0"
          />
        </div>
      ))}
      <div className="flex items-center justify-between pl-6">
        <Button variant="ghost" size="sm" icon={Plus} onClick={() => { focusAt.current = bullets.length; set([...bullets, ""]); }}>
          Add point
        </Button>
        <span className="text-[11px] text-muted-foreground">Enter adds a new point</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export function Card({ className, children, ...props }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card text-card-foreground shadow-soft", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, icon: Icon, actions, className }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6", className)}>
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="w-[18px] h-[18px]" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-foreground leading-6">{title}</h3>
          {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn("px-5 pb-5 sm:px-6 sm:pb-6", className)}>{children}</div>;
}

/** Title row at the top of each screen. */
export function PageHeader({ title, description, actions, children }) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-tight font-semibold tracking-tight text-foreground">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

const BADGE_TONES = {
  neutral: "bg-muted text-muted-foreground border-border",
  primary: "bg-accent text-accent-foreground border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/25",
  danger: "bg-destructive/10 text-destructive border-destructive/20",
};

export function Badge({ tone = "neutral", dot = false, className, children }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap", BADGE_TONES[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-14", className)}>
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function SkeletonGrid({ count = 6, className = "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4", itemClass = "h-40" }) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className={cn("rounded-xl", itemClass)} />
      ))}
    </div>
  );
}

/** Initial-letter avatar with a stable, soft tint per name. */
const AVATAR_TINTS = [
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
];
export function Avatar({ name = "?", size = "md", className }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  const tint = AVATAR_TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TINTS.length];
  const sz = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-12 w-12 text-base" : "h-10 w-10 text-sm";
  return <div className={cn("flex flex-shrink-0 items-center justify-center rounded-full font-semibold", sz, tint, className)}>{initials}</div>;
}

/* ------------------------------------------------------------------ */
/* Overlays: Modal, Sheet                                              */
/* ------------------------------------------------------------------ */

function useOverlay(open, onClose) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus the first field (or the panel) once it has mounted.
    const t = setTimeout(() => {
      const el = panel.current?.querySelector("[data-autofocus], input:not([type=hidden]):not([disabled]), textarea, select") || panel.current;
      el?.focus({ preventScroll: true });
    }, 30);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);
  return panel;
}

export function Modal({ open, onClose, title, description, icon: Icon, children, footer, size = "md" }) {
  const panel = useOverlay(open, onClose);
  const width = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl" }[size];
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.1 }}
            className={cn("relative w-full bg-popover text-popover-foreground border border-border shadow-pop rounded-t-2xl sm:rounded-2xl outline-none max-h-[90vh] flex flex-col", width)}
          >
            <div className="flex items-start gap-3 px-6 pt-5 pb-4">
              {Icon && (
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="w-[18px] h-[18px]" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
                {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
              </div>
              <IconAction icon={X} label="Close" onClick={onClose} className="-mr-2 -mt-1" />
            </div>
            <div className="px-6 pb-5 overflow-y-auto admin-scroll">{children}</div>
            {footer && <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-6 py-4 border-t border-border bg-muted/40 rounded-b-2xl">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Slide-over panel from the right; full screen on phones. Used for create/edit forms. */
export function Sheet({ open, onClose, title, description, children, footer, width = "max-w-xl", as = "div", onSubmit }) {
  const panel = useOverlay(open, onClose);
  const Wrapper = as;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55] flex justify-end">
          <motion.div className="absolute inset-0 bg-black/30 dark:bg-black/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className={cn("relative h-full w-full bg-popover border-l border-border shadow-pop outline-none", width)}
          >
            <Wrapper onSubmit={onSubmit} className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-border">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-foreground">{title}</h2>
                  {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
                </div>
                <IconAction icon={X} label="Close" onClick={onClose} className="-mr-2" />
              </div>
              <div className="flex-1 overflow-y-auto admin-scroll px-6 py-6">{children}</div>
              {footer && <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-muted/40">{footer}</div>}
            </Wrapper>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Group of related fields inside a form, with a quiet heading. */
export function FormSection({ title, description, children, className }) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || description) && (
        <div>
          {title && <h3 className="text-sm font-semibold text-foreground">{title}</h3>}
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

const TOAST_STYLES = {
  success: { icon: CheckCircle2, cls: "text-success" },
  error: { icon: XCircle, cls: "text-destructive" },
  warning: { icon: AlertTriangle, cls: "text-warning" },
  info: { icon: Info, cls: "text-primary" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback(
    (message, type = "success") => {
      const id = Math.random().toString(36).slice(2);
      setToasts((t) => [...t.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), type === "error" ? 6000 : 3500);
    },
    [dismiss],
  );
  return (
    <ToastContext.Provider value={show}>
      {children}
      {createPortal(
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] flex flex-col items-end gap-2 pointer-events-none" aria-live="polite">
          <AnimatePresence initial={false}>
            {toasts.map((t) => {
              const s = TOAST_STYLES[t.type] || TOAST_STYLES.info;
              return (
                <motion.div
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
                  className="pointer-events-auto flex w-full sm:w-auto sm:min-w-[300px] max-w-sm items-start gap-3 rounded-xl border border-border bg-popover px-4 py-3 shadow-pop"
                  role={t.type === "error" ? "alert" : "status"}
                >
                  <s.icon className={cn("w-5 h-5 flex-shrink-0 mt-px", s.cls)} />
                  <p className="flex-1 text-sm text-foreground leading-5">{t.message}</p>
                  <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground -mr-1">
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm dialog (replaces window.confirm)                            */
/* ------------------------------------------------------------------ */

const ConfirmContext = createContext(async () => false);
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const confirm = useCallback(
    (opts) => new Promise((resolve) => setState({ title: "Are you sure?", confirmLabel: "Confirm", tone: "danger", ...opts, resolve })),
    [],
  );
  const close = useCallback((value) => {
    setState((s) => {
      s?.resolve(value);
      return null;
    });
  }, []);
  const cancel = useCallback(() => close(false), [close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={!!state}
        onClose={cancel}
        size="sm"
        icon={state?.tone === "danger" ? AlertTriangle : Info}
        title={state?.title}
        description={state?.description}
        footer={
          <>
            <Button variant="secondary" onClick={cancel}>Cancel</Button>
            <Button variant={state?.tone === "danger" ? "danger" : "primary"} onClick={() => close(true)} data-autofocus>
              {state?.confirmLabel}
            </Button>
          </>
        }
      />
    </ConfirmContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Theme toggle                                                        */
/* ------------------------------------------------------------------ */

export function AdminThemeToggle({ className }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  const change = () => {
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => toggleTheme());
    } else toggleTheme();
  };
  return (
    <button
      type="button"
      onClick={change}
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors overflow-hidden",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={dark ? "moon" : "sun"}
          initial={{ y: 14, opacity: 0, rotate: -45 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -14, opacity: 0, rotate: 45 }}
          transition={{ duration: 0.2 }}
          className="flex"
        >
          {dark ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* JSON assistant (paste AI-generated JSON into a form)                */
/* ------------------------------------------------------------------ */

/** Tolerates code fences and raw newlines inside strings, which AI tools often emit. */
export function parseLooseJson(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  cleaned = cleaned.trim();
  let inString = false;
  let result = "";
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"' && (i === 0 || cleaned[i - 1] !== "\\")) {
      inString = !inString;
      result += ch;
    } else if (inString && (ch === "\n" || ch === "\r")) {
      if (ch === "\n") result += "\\n";
    } else result += ch;
  }
  return JSON.parse(result);
}

export function JsonAssistant({ open, onClose, title = "Import from JSON", description, copyText, copyLabel = "Copy schema", onApply, extraAction }) {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (!open) { setText(""); setError(""); setCopied(false); }
  }, [open]);

  const parse = () => {
    try {
      setError("");
      return parseLooseJson(text);
    } catch {
      setError("That doesn't look like valid JSON. Check for missing quotes or commas.");
      return null;
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={Braces}
      title={title}
      description={description || "Paste JSON generated by an AI tool to fill the form in one go."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          {extraAction && (
            <Button variant="secondary" disabled={!text.trim()} onClick={() => { const p = parse(); if (p) extraAction.onClick(p); }}>
              {extraAction.label}
            </Button>
          )}
          <Button disabled={!text.trim()} onClick={() => { const p = parse(); if (p) onApply(p); }}>
            Load into form
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-3.5 py-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Copy the {copyLabel.toLowerCase().includes("prompt") ? "prompt" : "schema"}, give it to ChatGPT or Claude with your details, then paste the result below.
          </p>
          <Button
            variant="secondary"
            size="sm"
            icon={copied ? Check : ClipboardCopy}
            onClick={async () => {
              await navigator.clipboard.writeText(copyText);
              setCopied(true);
              toast("Copied to clipboard", "success");
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? "Copied" : copyLabel}
          </Button>
        </div>
        <Field label="JSON">
          <Textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            rows={9}
            placeholder={'{\n  "title": "…"\n}'}
            className="font-mono text-xs"
            spellCheck={false}
          />
        </Field>
        {error && (
          <p className="flex items-center gap-2 text-sm text-destructive">
            <XCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Unsaved-changes bar for single-record forms                         */
/* ------------------------------------------------------------------ */

export function UnsavedBar({ dirty, saving, onDiscard, formId, label = "Save changes" }) {
  return (
    <AnimatePresence>
      {dirty && (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ type: "spring", damping: 26, stiffness: 300 }}
          className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-3 rounded-xl border border-border bg-popover/95 px-4 py-3 shadow-pop backdrop-blur"
        >
          <p className="flex items-center gap-2 text-sm text-foreground">
            <span className="h-2 w-2 rounded-full bg-warning" aria-hidden="true" />
            Unsaved changes
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onDiscard} disabled={saving}>Discard</Button>
            <Button type="submit" form={formId} size="sm" loading={saving}>{label}</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Tag input (chips)                                                   */
/* ------------------------------------------------------------------ */

/** Type and press Enter or comma to add; Backspace removes the last chip. */
export function TagInput({ value = [], onChange, suggestions = [], placeholder = "Add a technology…", id }) {
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);
  const lower = value.map((v) => v.toLowerCase());

  const add = (raw) => {
    const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
    const next = [...value];
    parts.forEach((p) => { if (!next.some((v) => v.toLowerCase() === p.toLowerCase())) next.push(p); });
    if (next.length !== value.length) onChange(next);
    setDraft("");
  };

  const matches = draft.trim()
    ? suggestions.filter((s) => s.toLowerCase().includes(draft.trim().toLowerCase()) && !lower.includes(s.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="relative">
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "flex min-h-[40px] w-full flex-wrap items-center gap-1.5 rounded-lg border bg-card px-2 py-1.5 shadow-soft transition-[border-color,box-shadow] cursor-text",
          focused ? "border-primary ring-4 ring-primary/15" : "border-input hover:border-muted-foreground/30",
        )}
      >
        {value.map((tag, i) => (
          <span key={`${tag}-${i}`} className="inline-flex items-center gap-1 rounded-md bg-accent pl-2 pr-1 py-0.5 text-xs font-medium text-accent-foreground">
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={(e) => { e.stopPropagation(); onChange(value.filter((_, j) => j !== i)); }}
              className="rounded p-0.5 hover:bg-primary/15"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          ref={inputRef}
          value={draft}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); if (draft.trim()) add(draft); }}
          onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); if (draft.trim()) add(draft); }
            else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          placeholder={value.length ? "" : placeholder}
          className="min-w-[120px] flex-1 bg-transparent px-1 py-0.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none"
        />
      </div>
      {focused && matches.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-border bg-popover p-1 shadow-pop">
          {matches.map((m) => (
            <button
              key={m}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); add(m); }}
              className="block w-full rounded-md px-2.5 py-1.5 text-left text-sm text-foreground hover:bg-muted"
            >
              {m}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Drag-to-reorder list                                                */
/* ------------------------------------------------------------------ */

function SortableItem({ item, children, onDragEnd, disabled }) {
  const controls = useDragControls();
  const handle = disabled ? null : (
    <button
      type="button"
      aria-label="Drag to reorder"
      title="Drag to reorder"
      onPointerDown={(e) => { e.preventDefault(); controls.start(e); }}
      className="flex h-8 w-6 flex-shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/50 hover:bg-muted hover:text-muted-foreground active:cursor-grabbing"
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className="relative list-none"
      whileDrag={{ scale: 1.015, zIndex: 20, boxShadow: "0 16px 40px -12px rgba(15,23,42,0.28)" }}
    >
      {children(handle)}
    </Reorder.Item>
  );
}

/**
 * Vertical list the admin can re-order by dragging the grip. `renderItem(item, handle)`
 * receives the drag handle to place in the row. Calls `onReorder(ids)` once, on drop.
 */
export function SortableList({ items, onReorder, renderItem, disabled = false, className }) {
  const [order, setOrder] = useState(items);
  const orderRef = useRef(items);
  useEffect(() => { setOrder(items); orderRef.current = items; }, [items]);

  const update = (next) => { orderRef.current = next; setOrder(next); };
  const commit = () => {
    const ids = orderRef.current.map((i) => i.id);
    if (ids.join() !== items.map((i) => i.id).join()) onReorder(ids);
  };

  return (
    <Reorder.Group axis="y" values={order} onReorder={update} className={cn("space-y-2", className)}>
      {order.map((item) => (
        <SortableItem key={item.id} item={item} onDragEnd={commit} disabled={disabled}>
          {(handle) => renderItem(item, handle)}
        </SortableItem>
      ))}
    </Reorder.Group>
  );
}

/* ------------------------------------------------------------------ */
/* Popover menu                                                        */
/* ------------------------------------------------------------------ */

export function Popover({ trigger, children, align = "right", side = "bottom", className }) {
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
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            role="menu"
            className={cn(
              "absolute z-50 min-w-[220px] rounded-xl border border-border bg-popover p-1.5 shadow-pop",
              align === "right" ? "right-0" : "left-0",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2",
              className,
            )}
            onClick={(e) => { if (e.target.closest("[data-close]")) setOpen(false); }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, tone, hint, as = "button", ...props }) {
  const Comp = as;
  return (
    <Comp
      type={as === "button" ? "button" : undefined}
      role="menuitem"
      data-close=""
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
        tone === "danger" ? "text-destructive hover:bg-destructive/10" : "text-foreground hover:bg-muted",
      )}
      {...props}
    >
      {Icon && <Icon className={cn("w-4 h-4 flex-shrink-0", tone === "danger" ? "" : "text-muted-foreground")} />}
      <span className="flex-1">{children}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </Comp>
  );
}

export const MenuSeparator = () => <div className="my-1 h-px bg-border" />;

export function Kbd({ children, className }) {
  return (
    <kbd className={cn("inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-muted px-1 text-[10px] font-medium text-muted-foreground", className)}>
      {children}
    </kbd>
  );
}

/** Says what the state is, not just an icon: an eye on its own reads as "view". */
export function VisibilityPill({ hidden, onClick, liveLabel = "Live", hiddenLabel = "Hidden", liveTitle = "Live on your portfolio. Click to hide it.", hiddenTitle = "Hidden from your portfolio. Click to show it." }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={hidden ? hiddenTitle : liveTitle}
      aria-label={hidden ? hiddenTitle : liveTitle}
      className={cn(
        "mx-1 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors",
        hidden
          ? "border-border bg-muted text-muted-foreground hover:text-foreground"
          : "border-success/30 bg-success/10 text-success hover:bg-success/15",
      )}
    >
      {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-success" />}
      {hidden ? hiddenLabel : liveLabel}
    </button>
  );
}
