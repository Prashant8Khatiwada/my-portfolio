import React, { useEffect, useMemo, useState } from "react";
import { Download, Eye, ChevronDown, Loader2 } from "lucide-react";
import { Button, Card, Field, Input, PageHeader, Switch, Textarea } from "./adminUI";
import { cn } from "../../lib/utils";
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

function SettingsSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold text-foreground"
      >
        {title}
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="px-4 pb-4 pt-1 space-y-1">{children}</div>}
    </Card>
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

  return (
    <div>
      <PageHeader
        title="CV Generator"
        description="Export an ATS-friendly resume tailored to the role you're applying for."
        actions={
          <Button icon={Download} onClick={download} loading={downloading} disabled={fontState !== "ready"}>
            Download PDF
          </Button>
        }
      />
      <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-230px)] lg:min-h-[600px]">
        {/* Settings */}
        <div className="lg:w-80 xl:w-96 flex-shrink-0 space-y-4 lg:h-full lg:overflow-y-auto admin-scroll lg:pr-1">
          <SettingsSection title="Target role">
            <div className="grid grid-cols-2 gap-2 pt-1">
              {ROLES.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(key)}
                  aria-pressed={role === key}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                    role === key ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/15" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground pt-2">
              {role === "portfolio" ? "Experience, featured projects and skills from your admin content." : `Content from ${cv.fileName}. Edit it in cvPresets.js.`}
            </p>
          </SettingsSection>

          <SettingsSection title="Sections">
            <div className="divide-y divide-border">
              {SECTIONS.map(([key, label]) => (
                <Switch key={key} className="py-2.5" label={label} checked={sections[key] !== false} onChange={(v) => setSections((s) => ({ ...s, [key]: v }))} />
              ))}
            </div>
          </SettingsSection>

          <SettingsSection title="Tailor for a job post">
            <div className="space-y-4 pt-1">
              <Field label="Title override">
                <Input type="text" placeholder={cv.title} value={titleOverride} onChange={(e) => setTitleOverride(e.target.value)} />
              </Field>
              <Field label="Profile override" hint="Leave empty to use the role's profile.">
                <Textarea rows={6} value={profileOverride} onChange={(e) => setProfileOverride(e.target.value)} />
              </Field>
            </div>
          </SettingsSection>
        </div>

        {/* Preview */}
        <Card className="flex-1 min-w-0 lg:h-full flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-xs text-muted-foreground">
            <Eye className="w-4 h-4" />
            <span className="font-medium text-foreground">Live preview</span>
            <span className="truncate">· {cv.fileName}</span>
          </div>
          <div className="flex-1 min-h-[600px] bg-muted/50 flex items-center justify-center">
            {fontState === "ready" ? (
              <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
                <CVPdfDocument cv={cv} sections={sections} />
              </PDFViewer>
            ) : fontState === "error" ? (
              <p className="text-sm text-destructive px-6 text-center">Could not load fonts from /fonts. Check public/fonts is deployed.</p>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Preparing preview…
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
