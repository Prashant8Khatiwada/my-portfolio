import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monitor, Moon, RotateCw, Smartphone, Sun, Tablet } from "lucide-react";
import { SegmentedControl } from "./adminUI";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/utils";

const DEVICES = {
  desktop: { width: 1440, label: "Desktop", icon: Monitor },
  tablet: { width: 820, label: "Tablet", icon: Tablet },
  mobile: { width: 390, label: "Mobile", icon: Smartphone },
};

const DEVICE_KEY = "admin-preview-device";

/**
 * The real public section, rendered in an isolated frame at a true device width and
 * scaled to fit the pane. Draft content streams in as you type.
 */
export default function LivePreview({ section, data, itemData, interactive = true }) {
  const frame = useRef(null);
  const box = useRef(null);
  const { theme: adminTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [device, setDevice] = useState(() => {
    try { return localStorage.getItem(DEVICE_KEY) || "desktop"; } catch { return "desktop"; }
  });
  const [theme, setTheme] = useState(adminTheme);
  const [reloadKey, setReloadKey] = useState(0);
  const [scope, setScope] = useState("item");
  const shownData = itemData && scope === "item" ? itemData : data;

  useEffect(() => {
    try { localStorage.setItem(DEVICE_KEY, device); } catch {}
  }, [device]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The frame says hello once its app has mounted.
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data?.type === "preview:ready") setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const post = (msg) => frame.current?.contentWindow?.postMessage(msg, window.location.origin);

  useEffect(() => {
    if (!ready) return undefined;
    const t = setTimeout(() => post({ type: "preview:update", section, data: shownData }), 120);
    return () => clearTimeout(t);
  }, [ready, section, shownData]);

  useEffect(() => {
    if (ready) post({ type: "preview:theme", theme });
  }, [ready, theme]);

  const dev = DEVICES[device];
  const pad = device === "desktop" ? 0 : 24;
  const scale = size.w ? Math.min(1, (size.w - pad * 2) / dev.width) : 1;
  const frameHeight = size.h ? (size.h - pad * 2) / scale : 800;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 flex-shrink-0 items-center gap-2 border-b border-border px-3">
        <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className={cn("h-2 w-2 rounded-full", ready ? "bg-success" : "bg-warning animate-pulse")} />
          {ready ? "Live preview" : "Loading…"}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          {itemData && (
            <SegmentedControl
              size="sm"
              value={scope}
              onChange={setScope}
              options={[{ value: "item", label: "This item" }, { value: "section", label: "Section" }]}
            />
          )}
          <SegmentedControl
            size="sm"
            value={device}
            onChange={setDevice}
            options={Object.entries(DEVICES).map(([value, d]) => ({ value, label: <span className="sr-only 2xl:not-sr-only">{d.label}</span>, icon: d.icon }))}
          />
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            title={theme === "dark" ? "Preview in light mode" : "Preview in dark mode"}
            aria-label="Toggle preview theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => { setReady(false); setReloadKey((k) => k + 1); }}
            title="Reload preview"
            aria-label="Reload preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div ref={box} className={cn("relative flex-1 overflow-hidden", device === "desktop" ? "bg-background" : "bg-muted/60")}>
        <div
          className={cn("absolute top-0 origin-top-left", device !== "desktop" && "overflow-hidden rounded-[22px] border border-border shadow-pop bg-background")}
          style={{
            width: dev.width,
            height: frameHeight,
            transform: `scale(${scale})`,
            left: device === "desktop" ? 0 : Math.max(pad, (size.w - dev.width * scale) / 2),
            top: pad,
          }}
        >
          <iframe
            key={reloadKey}
            ref={frame}
            src="/admin/preview"
            title="Live preview"
            className="h-full w-full border-0 bg-background"
            style={{ pointerEvents: interactive ? "auto" : "none" }}
          />
        </div>
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
