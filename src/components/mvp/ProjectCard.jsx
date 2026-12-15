import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ExternalLink,
  Github,
  Maximize2,
  X,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { hoverLift } from "../../lib/animations";

// Projects without a screenshot get a gradient picked from the title, so each keeps the same colours.
const FALLBACK_GRADIENTS = [
  ["#4F46E5", "#06B6D4"],
  ["#7C3AED", "#EC4899"],
  ["#059669", "#84CC16"],
  ["#EA580C", "#EAB308"],
  ["#0F766E", "#3B82F6"],
  ["#BE123C", "#F97316"],
  ["#1E3A8A", "#8B5CF6"],
  ["#0369A1", "#10B981"],
];

function fallbackGradient(title = "") {
  const hash = [...title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [from, to] = FALLBACK_GRADIENTS[hash % FALLBACK_GRADIENTS.length];
  return `radial-gradient(circle at 20% 20%, rgba(255,255,255,0.25), transparent 45%), linear-gradient(135deg, ${from}, ${to})`;
}

const initials = (title = "") =>
  title.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

export default function ProjectCard({ project }) {
  const {
    title,
    description,
    image,
    technologies = [],
    github,
    demo,
    featured,
  } = project || {};

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState("desktop"); // desktop | tablet | mobile
  const fullscreenRef = useRef(null);

  useEffect(() => {
    if (isFullscreen && fullscreenRef.current) {
      // request fullscreen on overlay element
      fullscreenRef.current
        .requestFullscreen()
        .catch((err) => console.warn("requestFullscreen failed:", err));
    } else if (!isFullscreen && document.fullscreenElement) {
      document
        .exitFullscreen()
        .catch((err) => console.warn("exitFullscreen:", err));
    }
  }, [isFullscreen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setViewMode("desktop");
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <motion.div
      {...hoverLift}
      className={cn(
        "group relative overflow-hidden rounded-2xl bg-card border border-border transition-all duration-300 h-full flex flex-col",
        "hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10"
      )}
    >
      {featured && (
        <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-lg shadow-primary/20">
          Featured
        </div>
      )}

      <div className="relative overflow-hidden aspect-[4/3] md:aspect-video bg-muted">
        {image ? (
          <img src={image} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div
            role="img"
            aria-label={title}
            className="w-full h-full flex items-center justify-center"
            style={{ backgroundImage: fallbackGradient(title) }}
          >
            <span className="text-5xl font-bold tracking-tight text-white/90 drop-shadow-md select-none">
              {initials(title)}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-muted-foreground mb-4 line-clamp-2">{description}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          {technologies.map((tech, index) => (
            <span
              key={index}
              className="px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors cursor-default"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* mt-auto pins buttons to the card bottom so cards in a row line up */}
        <div className="flex flex-wrap gap-2 mt-auto">
          {demo && (
            <button
              onClick={() => setIsFullscreen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all text-sm font-medium shadow-sm hover:shadow-md hover:shadow-accent/20"
            >
              <Maximize2 className="w-4 h-4" />
              Full Screen
            </button>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-card text-foreground border-2 border-border hover:border-secondary hover:bg-secondary/5 transition-all text-sm font-medium"
            >
              <Github className="w-4 h-4" />
              Code
            </a>
          )}
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-sm font-medium shadow-sm hover:shadow-md hover:shadow-primary/20"
            >
              <ExternalLink className="w-4 h-4" />
              Live Demo
            </a>
          )}
        </div>
      </div>

      {isFullscreen && (
        <div
          ref={fullscreenRef}
          className="fixed inset-0 z-[9999] bg-background flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-border bg-background">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <div className="hidden md:flex gap-2 ml-4">
                <button
                  onClick={() => setViewMode("desktop")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    viewMode === "desktop"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  <Monitor className="w-4 h-4" />
                  Desktop
                </button>

                <button
                  onClick={() => setViewMode("tablet")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    viewMode === "tablet"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  <Tablet className="w-4 h-4" />
                  Tablet
                </button>

                <button
                  onClick={() => setViewMode("mobile")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    viewMode === "mobile"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  <Smartphone className="w-4 h-4" />
                  Mobile
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setIsFullscreen(false);
                setViewMode("desktop");
              }}
              className="p-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Iframe wrapper */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-muted/30">
            {/* responsive preview container */}
            <div
              className={cn(
                "bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300 mx-auto",
                // width classes (desktop uses full width)
                viewMode === "desktop"
                  ? "w-full h-full max-h-[90vh]"
                  : viewMode === "tablet"
                  ? "w-[768px] max-w-full max-h-[90vh]"
                  : "w-[375px] max-w-full max-h-[90vh]"
              )}
              // inline styles to ensure the preview doesn't exceed viewport height and keeps intended device pixel height when possible
              style={
                viewMode === "tablet"
                  ? { height: "min(90vh, 1024px)" }
                  : viewMode === "mobile"
                  ? { height: "min(90vh, 812px)" }
                  : { height: "100%" }
              }
            >
              <iframe
                src={demo}
                title={`${title} fullscreen preview`}
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms"
              />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
