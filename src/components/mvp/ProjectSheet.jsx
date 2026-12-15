import React, { useEffect, useRef, useState } from "react";
import { getProjectImage } from "../../lib/assetFallbacks";
import { points, projectLine } from "../../lib/copy";
import StretchPreview from "./StretchPreview";

// Only these sites let other pages embed them; the rest refuse and would show a blank frame.
const EMBEDDABLE = ["benchup.ai", "fotosfolio.com"];

export function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Everything about one project, sliding up over the page. */
export default function ProjectSheet({ project, onClose }) {
  const dialog = useRef(null);
  const [resizing, setResizing] = useState(false);
  const site = host(project.live_url);
  const image = getProjectImage(project.title, project.image_url);

  useEffect(() => {
    const node = dialog.current;
    const page = document.documentElement;
    node.showModal();
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = "";
      node.close();
    };
  }, []);

  return (
    <>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={(e) => e.target === dialog.current && onClose()}
        aria-labelledby="sheet-title"
        className="sheet"
      >
        <div className="sticky top-0 z-10 bg-ground flex items-center justify-between gap-6 px-5 md:px-10 py-4 border-b border-line">
          <h2 id="sheet-title" className="text-2xl md:text-3xl font-extrabold leading-tight">{project.title}</h2>
          <button type="button" onClick={onClose} className="link font-bold text-xl">Close</button>
        </div>
        <div className="px-5 md:px-10 py-8 md:py-12">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-2xl md:text-3xl leading-snug font-semibold mb-7">{projectLine(project)}</p>
              <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-lg font-bold">
                {site && (
                  <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="button">Visit {site}</a>
                )}
                {EMBEDDABLE.includes(site) && (
                  <button type="button" onClick={() => setResizing(true)} className="link">Resize it live</button>
                )}
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="link">Read the code</a>
                )}
              </div>
            </div>
            {image && <img src={image} alt={`${project.title} interface`} className="lg:col-span-7 w-full" />}
          </div>
          <h3 className="text-2xl font-extrabold mt-12 mb-4">How it was built</h3>
          <ul className="grid md:grid-cols-2 gap-x-14 gap-y-6">
            {points(project).map((line) => (
              <li key={line} className="border-t-[3px] border-ink pt-4">{line}</li>
            ))}
          </ul>
          <p className="mt-10 font-semibold text-soft">{(project.tags || []).join(", ")}</p>
        </div>
      </dialog>
      {resizing && <StretchPreview project={project} onClose={() => setResizing(false)} />}
    </>
  );
}
