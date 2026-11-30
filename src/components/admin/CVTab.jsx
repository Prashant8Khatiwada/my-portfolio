import React, { useState } from "react";
import { FileText, Download, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { PDFViewer } from "@react-pdf/renderer";
import CVPdfDocument from "./CVPdfDocument";

// ─── Print styles injected once into <head> ───────────────────────────────────
const PRINT_CSS = `
@media print {
  body * { visibility: hidden !important; }
  #cv-printable, #cv-printable * { visibility: visible !important; }
  
  /* Reset all layouts and constraints for clean printing */
  html, body, #root, main, div, section {
    position: static !important;
    overflow: visible !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    display: block !important;
  }
  
  #cv-printable {
    display: block !important;
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    padding: 0.6in 0.7in !important;
    background: #fff !important;
  }
  @page { margin: 0; size: A4; }
  .cv-section {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
}
`;

const TEMPLATES = {
  classic: {
    label: "Classic",
    accent: "#000000",
    headingBorder: "2px solid #000000",
    fontFamily: '"Times New Roman", Georgia, serif',
    nameFontSize: "26px",
    nameColor: "#000000",
    lineHeight: 1.5,
  },
  professional: {
    label: "Professional",
    accent: "#1a56db",
    headingBorder: "1.5px solid #1a56db",
    fontFamily: "Arial, Helvetica, sans-serif",
    nameFontSize: "26px",
    nameColor: "#1a56db",
    lineHeight: 1.5,
  },
  minimal: {
    label: "Minimal",
    accent: "#374151",
    headingBorder: "1px solid #d1d5db",
    fontFamily: "Arial, Helvetica, sans-serif",
    nameFontSize: "28px",
    nameColor: "#111827",
    lineHeight: 1.6,
  },
};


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

export default function CVTab({ profile, skills = [], timeline = [], projects = [], services = [] }) {
  React.useEffect(() => {
    if (document.getElementById("cv-print-styles")) return;
    const style = document.createElement("style");
    style.id = "cv-print-styles";
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);
    return () => {
      const el = document.getElementById("cv-print-styles");
      if (el) el.remove();
    };
  }, []);

  const [template, setTemplate] = useState("professional");
  const [options, setOptions] = useState({
    showTitle: true,
    showSummary: true,
    showSkills: true,
    showExperience: true,
    showProjects: true,
    showEducation: true,
    showServices: false,
    showLanguages: true,
    featuredOnly: true,
    jobTitleOverride: "Fullstack Developer",
    phone: "+977  9762713987",
    location: "Kathmandu, Nepal",
    portfolioUrl: "khatiwadaprashant.com.np",
    emailOverride: "prashantkhatiwada554@gmail.com",
    summaryOverride: "",
  });

  const setOpt = (key, val) => setOptions((o) => ({ ...o, [key]: val }));

  const inputCls =
    "w-full bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/20 transition-all";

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
            onClick={() => window.print()}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-all shadow-sm"
          >
            <Download className="w-3 h-3" /> PDF
          </button>
        </div>

        {/* Template picker */}
        <SettingsSection title="Template">
          <div className="grid grid-cols-3 gap-2 pt-2">
            {Object.entries(TEMPLATES).map(([key, tmpl]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTemplate(key)}
                className={`py-2 px-1 rounded-lg border text-xs font-semibold transition-all ${
                  template === key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                }`}
              >
                {tmpl.label}
              </button>
            ))}
          </div>
        </SettingsSection>

        {/* Sections */}
        <SettingsSection title="Sections">
          <Toggle label="Professional Title" checked={options.showTitle} onChange={(v) => setOpt("showTitle", v)} />
          <Toggle label="Professional Summary" checked={options.showSummary} onChange={(v) => setOpt("showSummary", v)} />
          <Toggle label="Technical Skills" checked={options.showSkills} onChange={(v) => setOpt("showSkills", v)} />
          <Toggle label="Experience" checked={options.showExperience} onChange={(v) => setOpt("showExperience", v)} />
          <Toggle label="Projects" checked={options.showProjects} onChange={(v) => setOpt("showProjects", v)} />
          <Toggle label="Education" checked={options.showEducation} onChange={(v) => setOpt("showEducation", v)} />
          <Toggle label="Languages" checked={options.showLanguages} onChange={(v) => setOpt("showLanguages", v)} />
          <Toggle label="Areas of Expertise" checked={options.showServices} onChange={(v) => setOpt("showServices", v)} />
        </SettingsSection>

        {/* Projects filter */}
        <SettingsSection title="Projects Filter">
          <Toggle label="Featured projects only" checked={options.featuredOnly} onChange={(v) => setOpt("featuredOnly", v)} />
          <p className="text-[10px] text-muted-foreground/50 pt-1">
            {options.featuredOnly
              ? `Showing ${projects.filter((p) => p.featured).length} featured`
              : `Showing all ${projects.length} projects`}
          </p>
        </SettingsSection>

        {/* Overrides */}
        <SettingsSection title="Overrides" defaultOpen={true}>
          <div className="space-y-3 pt-1">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Job Title Override</label>
              <input className={inputCls} type="text" placeholder={profile?.title || "Fullstack Developer"} value={options.jobTitleOverride} onChange={(e) => setOpt("jobTitleOverride", e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Email Override</label>
              <input className={inputCls} type="email" placeholder="prashantkhatiwada554@gmail.com" value={options.emailOverride} onChange={(e) => setOpt("emailOverride", e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Phone Number</label>
              <input className={inputCls} type="text" placeholder="+977 9800000000" value={options.phone} onChange={(e) => setOpt("phone", e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Location</label>
              <input className={inputCls} type="text" placeholder="Kathmandu, Nepal" value={options.location} onChange={(e) => setOpt("location", e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Portfolio URL</label>
              <input className={inputCls} type="text" placeholder="khatiwadaprashant.com.np" value={options.portfolioUrl} onChange={(e) => setOpt("portfolioUrl", e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/60 mb-1 block">Professional Summary Override</label>
              <textarea className="w-full bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none" rows={4} placeholder="Type custom professional summary here..." value={options.summaryOverride} onChange={(e) => setOpt("summaryOverride", e.target.value)} />
            </div>
          </div>
        </SettingsSection>

        {/* ATS Tips */}
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4 space-y-2">
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Eye className="w-3 h-3" /> ATS Compliance ✓
          </p>
          <ul className="space-y-1">
            {["Single-column layout", "Standard section headings", "Bullet points for roles", "No images in output", "System-safe fonts only"].map((tip) => (
              <li key={tip} className="text-[10px] text-muted-foreground flex items-start gap-1.5">
                <span className="text-emerald-500 mt-0.5 flex-shrink-0">✓</span> {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* CV Preview */}
      <div className="flex-1 min-w-0 lg:h-full flex flex-col">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-border mb-5 bg-background/80 backdrop-blur-sm w-full px-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> Live Preview — PDF Mode
          </p>
        </div>

        <div className="flex-1 w-full rounded-xl overflow-hidden border border-border shadow-2xl min-h-[600px] bg-card">
          <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
            <CVPdfDocument
              profile={profile}
              skills={skills}
              timeline={timeline}
              projects={projects}
              services={services}
              options={options}
              template={template}
            />
          </PDFViewer>
        </div>
      </div>
    </div>
  );
}
