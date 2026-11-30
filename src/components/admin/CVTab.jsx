import React, { useEffect, useMemo, useState } from "react";
import { FileText, Download, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { PDFViewer, pdf } from "@react-pdf/renderer";
import CVPdfDocument, { loadCvFonts } from "./CVPdfDocument";
import { CV_PRESETS } from "./cvPresets";

const SECTIONS = [
  ["profile", "Profile"],
  ["experience", "Professional Experience"],
  ["projects", "Key Projects"],
  ["education", "Education"],
  ["skills", "Core Skills"],
  ["languages", "Languages"],
];

const byOrder = (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0);
const toLines = (text) => (text || "").split("\n").map((l) => l.replace(/^[\s•●*-]+/, "").trim()).filter(Boolean);

// Same layout, filled from the admin-managed tables (keeps contact, education and languages from the presets).
function fromPortfolio({ profile, timeline, projects, skills }) {
  const base = CV_PRESETS.midFullstack;
  const groups = {};
  [...skills].sort(byOrder).forEach((sk) => (groups[sk.category || "Other"] ||= []).push(sk.name));
  return {
    ...base,
    fileName: "Prashant_Khatiwada_CV.pdf",
    title: profile?.title || base.title,
    profile: profile?.description || base.profile,
    experience: timeline.filter((t) => t.type === "work").sort(byOrder)
      .map((t) => ({ role: t.title, company: t.company, dates: t.year, bullets: toLines(t.description) })),
    projects: projects.filter((p) => p.featured).sort(byOrder).map((p) => ({
      title: p.title,
      bullets: toLines(p.description),
      url: p.live_url?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      stack: (p.tags || []).join(", "),
    })),
    skills: Object.entries(groups).map(([label, names]) => ({ label, text: names.join(", ") })),
  };
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-1.5">
      <span className="text-sm text-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${checked ? "bg-primary" : "bg-muted"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${checked ? "translate-x-4" : "translate-x-0"}`} />
      </button>
    </label>
  );
}

function SettingsSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted/60 transition-colors text-sm font-semibold text-foreground"
      >
        {title}
        {open ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
      {open && <div className="px-4 pb-3 pt-1 space-y-0.5 bg-card">{children}</div>}
    </div>
  );
}

const ROLES = [...Object.entries(CV_PRESETS).map(([key, p]) => [key, p.label]), ["portfolio", "From portfolio data"]];

export default function CVTab({ profile, skills = [], timeline = [], projects = [] }) {
  const [role, setRole] = useState("frontend");
  const [sections, setSections] = useState({});
  const [titleOverride, setTitleOverride] = useState("");
  const [profileOverride, setProfileOverride] = useState("");
  const [fontState, setFontState] = useState("loading");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadCvFonts().then(() => setFontState("ready"), () => setFontState("error"));
  }, []);

  const cv = useMemo(() => {
    const base = role === "portfolio" ? fromPortfolio({ profile, timeline, projects, skills }) : CV_PRESETS[role];
    return { ...base, title: titleOverride || base.title, profile: profileOverride || base.profile };
  }, [role, profile, timeline, projects, skills, titleOverride, profileOverride]);

  const download = async () => {
    setDownloading(true);
    try {
      const blob = await pdf(<CVPdfDocument cv={cv} sections={sections} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: cv.fileName });
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const inputCls =
    "w-full bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/20 transition-all";
  const labelCls = "text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block";

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-140px)] lg:overflow-hidden">
      {/* Settings */}
      <div className="lg:w-80 xl:w-96 flex-shrink-0 space-y-4 lg:h-full lg:overflow-y-auto pr-2 pb-6">
        <div className="flex items-center gap-2 pb-3 border-b border-border sticky top-0 bg-background z-10">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">CV Generator</h2>
            <p className="text-[10px] text-muted-foreground/60">ATS-optimised resume</p>
          </div>
          <button
            onClick={download}
            disabled={fontState !== "ready" || downloading}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-all shadow-sm disabled:opacity-50"
          >
            <Download className="w-3 h-3" /> {downloading ? "Saving…" : "PDF"}
          </button>
        </div>

        <SettingsSection title="Target role">
          <div className="grid grid-cols-2 gap-2 pt-2">
            {ROLES.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRole(key)}
                className={`py-2 px-1 rounded-lg border text-xs font-semibold transition-all ${
                  role === key ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground/50 pt-2">
            {role === "portfolio" ? "Experience, featured projects and skills from the admin tables." : `Content from ${cv.fileName}. Edit it in cvPresets.js.`}
          </p>
        </SettingsSection>

        <SettingsSection title="Sections">
          {SECTIONS.map(([key, label]) => (
            <Toggle key={key} label={label} checked={sections[key] !== false} onChange={(v) => setSections((s) => ({ ...s, [key]: v }))} />
          ))}
        </SettingsSection>

        <SettingsSection title="Tailor for a job post">
          <div className="space-y-3 pt-1">
            <div>
              <label className={labelCls}>Title override</label>
              <input className={inputCls} type="text" placeholder={cv.title} value={titleOverride} onChange={(e) => setTitleOverride(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Profile override</label>
              <textarea className={`${inputCls} resize-none`} rows={5} placeholder="Leave empty to use the role's profile" value={profileOverride} onChange={(e) => setProfileOverride(e.target.value)} />
            </div>
          </div>
        </SettingsSection>
      </div>

      {/* Preview */}
      <div className="flex-1 min-w-0 lg:h-full flex flex-col">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-border mb-5 w-full px-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> Live Preview — {cv.fileName}
          </p>
        </div>
        <div className="flex-1 w-full rounded-xl overflow-hidden border border-border shadow-2xl min-h-[600px] bg-card flex items-center justify-center">
          {fontState === "ready" ? (
            <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
              <CVPdfDocument cv={cv} sections={sections} />
            </PDFViewer>
          ) : (
            <p className="text-sm text-muted-foreground">
              {fontState === "error" ? "Could not load fonts from /fonts. Check public/fonts is deployed." : "Loading fonts…"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
