import React, { useId, useLayoutEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "../../lib/utils";

/**
 * Pieces for editing a section in place: text that looks like the page until you point at it,
 * then shows a soft outline, and a label on top while it's being edited.
 */

const TONES = {
  // On the marigold hero
  hero: {
    label: "text-[#171b2e]/60",
    hint: "text-[#171b2e]/55",
    field: "hover:bg-white/30 focus:bg-white/55 focus:ring-[#171b2e]/25 placeholder:text-[#171b2e]/35 text-[#171b2e]",
  },
  // On the light "ground" of the about section
  ground: {
    label: "text-[#171b2e]/55",
    hint: "text-[#171b2e]/50",
    field: "hover:bg-[#171b2e]/[0.04] focus:bg-white focus:ring-[#171b2e]/20 placeholder:text-[#171b2e]/30 text-[#171b2e]",
  },
};

const ToneContext = React.createContext(TONES.hero);

export function CanvasField({ label, hint, tone = "hero", children, className }) {
  const id = useId();
  const t = TONES[tone];
  return (
    <ToneContext.Provider value={t}>
      <div className={cn("group/field", className)}>
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <label htmlFor={id} className={cn("text-[11px] font-semibold uppercase tracking-[0.08em]", t.label)}>{label}</label>
          {hint && <span className={cn("text-xs", t.hint)}>{hint}</span>}
        </div>
        {children(id)}
      </div>
    </ToneContext.Provider>
  );
}

const base = "block rounded-lg bg-transparent px-2 -mx-2 py-1 outline-none ring-0 transition-[background-color,box-shadow] duration-150 focus:ring-2";

export function CanvasInput({ value, onChange, className, autoWidth = false, ...props }) {
  const t = React.useContext(ToneContext);
  const input = (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(base, t.field, autoWidth ? "col-start-1 row-start-1 w-[calc(100%+1rem)] min-w-[6ch]" : "w-[calc(100%+1rem)]", className)}
      {...props}
    />
  );
  if (!autoWidth) return input;
  // An invisible copy of the text sizes the field, so what follows sits right after the words.
  return (
    <span className="inline-grid max-w-full">
      <span aria-hidden="true" className={cn("invisible col-start-1 row-start-1 whitespace-pre px-2 py-1", className)}>{value || props.placeholder}</span>
      {input}
    </span>
  );
}

/** A textarea that grows with its text, so a paragraph reads like a paragraph. */
export function CanvasTextarea({ value, onChange, className, ...props }) {
  const t = React.useContext(ToneContext);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(base, t.field, "w-[calc(100%+1rem)] resize-none overflow-hidden", className)}
      {...props}
    />
  );
}

/** One contact link: icon, label and value on a single line, with a button to open it. */
export function LinkRow({ icon: Icon, label, value, onChange, href, ...props }) {
  const id = useId();
  return (
    <div className="flex items-center gap-3 px-5 py-3 sm:px-6">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <label htmlFor={id} className="w-20 flex-shrink-0 text-sm font-medium text-foreground">{label}</label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-border focus:border-input focus:bg-background focus:ring-2 focus:ring-ring/20"
        {...props}
      />
      <a
        href={href || undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${label}`}
        aria-disabled={!href}
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          !href && "pointer-events-none opacity-30",
        )}
      >
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
