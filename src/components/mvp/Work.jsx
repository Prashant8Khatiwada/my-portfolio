import React, { useState } from "react";
import { getProjectColors, getProjectImage } from "../../lib/assetFallbacks";
import StretchPreview from "./StretchPreview";
import LoadState from "./LoadState";

// Only these sites let other pages embed them; the rest refuse and would show a blank frame.
const EMBEDDABLE = ["benchup.ai", "fotosfolio.com"];

function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// Makes the figures in a sentence stand out.
function Figures({ children }) {
  return children
    .split(/(\b\d+\b)/)
    .map((part, i) => (i % 2 ? <strong key={i} className="font-extrabold text-[1.15em]">{part}</strong> : part));
}

const lines = (project) => (project.description || "").split("\n").filter(Boolean);

function Links({ project, onStretch }) {
  const site = host(project.live_url);
  return (
    <div className="flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
      {site && (
        <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4 py-1">
          Visit {site}
        </a>
      )}
      {EMBEDDABLE.includes(site) && (
        <button type="button" onClick={() => onStretch(project)} className="underline decoration-2 underline-offset-4 py-1">
          Stretch it yourself
        </button>
      )}
      {project.github_url && (
        <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4 py-1">
          Read the code
        </a>
      )}
    </div>
  );
}

function CaseStudy({ project, flip, onStretch }) {
  const [background, color] = getProjectColors(project.title);
  const image = getProjectImage(project.title, project.image_url);
  const [lead, ...rest] = lines(project);

  return (
    <article style={{ background, color }} className="overflow-hidden pt-16 md:pt-24 pb-14 md:pb-20">
      <h3 className="display px-5 md:px-10 text-[clamp(2.75rem,8.5vw,8.5rem)] mb-8 md:mb-12">{project.title}</h3>
      <div className={`grid lg:grid-cols-12 gap-8 lg:gap-12 ${flip ? "" : "lg:pl-10"} ${flip ? "lg:pr-10" : ""}`}>
        {image && (
          <img
            src={image}
            alt={`${project.title} interface`}
            loading="lazy"
            className={`w-full lg:col-span-8 aspect-[2/1] object-cover object-top ${flip ? "" : "lg:order-2"}`}
          />
        )}
        <div className="lg:col-span-4 px-5 lg:px-0 flex flex-col gap-6 justify-between">
          <p className="text-xl md:text-2xl leading-snug">
            <Figures>{lead || ""}</Figures>
          </p>
          <Links project={project} onStretch={onStretch} />
        </div>
      </div>
      <ul className="grid md:grid-cols-3 gap-6 md:gap-10 px-5 md:px-10 mt-10 md:mt-14">
        {rest.map((line) => (
          <li key={line}>
            <Figures>{line}</Figures>
          </li>
        ))}
      </ul>
      <p className="px-5 md:px-10 mt-10 font-semibold [font-stretch:88%]">{(project.tags || []).join(", ")}</p>
    </article>
  );
}

function Row({ project, open, onToggle, onStretch }) {
  const [background, color] = getProjectColors(project.title);
  const [hover, setHover] = useState(false);
  const image = getProjectImage(project.title, project.image_url);
  const lit = open || hover;
  const panelId = `project-${project.id}`;

  return (
    <li
      style={lit ? { background, color } : undefined}
      className="border-t border-line transition-colors duration-200"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="w-full text-left px-5 md:px-10 py-4 md:py-5 flex flex-col md:flex-row md:items-baseline md:justify-between gap-x-8 -outline-offset-4"
        >
          <span className="stretch from-left text-3xl md:text-5xl font-extrabold leading-tight" data-text={project.title}>
            {project.title}
          </span>
          <span className="font-medium [font-stretch:88%] md:text-right">{(project.tags || []).slice(0, 4).join(", ")}</span>
        </button>
      </h3>
      <div id={panelId} className="row-panel" data-open={open}>
        <div className="overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8 px-5 md:px-10 pt-2 pb-10">
            <div className="lg:col-span-5 flex flex-col gap-4">
              {lines(project).map((line) => (
                <p key={line} className="max-w-prose">{line}</p>
              ))}
              <Links project={project} onStretch={onStretch} />
            </div>
            {image && (
              <img src={image} alt={`${project.title} interface`} loading="lazy" className="lg:col-span-7 w-full aspect-[2/1] object-cover object-top" />
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Work({ projects, failed, retry }) {
  const [openId, setOpenId] = useState(null);
  const [preview, setPreview] = useState(null);

  // Projects written up in three or more points get a full spread; the rest go in the list.
  const spreads = projects?.filter((p) => lines(p).length >= 3) || [];
  const others = projects?.filter((p) => lines(p).length < 3) || [];

  return (
    <section id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="display text-5xl md:text-7xl px-5 md:px-10 pt-20 md:pt-28 pb-10 md:pb-14">
        Things I&rsquo;ve built
      </h2>
      {!projects && <LoadState what="projects" failed={failed} retry={retry} />}
      {spreads.map((project, i) => (
        <CaseStudy key={project.id} project={project} flip={i % 2 === 1} onStretch={setPreview} />
      ))}
      {others.length > 0 && (
        <>
          <h2 className="display text-4xl md:text-5xl px-5 md:px-10 pt-16 md:pt-24 pb-8">And {others.length} more</h2>
          <ul className="border-b border-line">
            {others.map((project) => (
              <Row
                key={project.id}
                project={project}
                open={openId === project.id}
                onToggle={() => setOpenId(openId === project.id ? null : project.id)}
                onStretch={setPreview}
              />
            ))}
          </ul>
        </>
      )}
      {preview && <StretchPreview project={preview} onClose={() => setPreview(null)} />}
    </section>
  );
}
