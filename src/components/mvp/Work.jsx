import React, { useEffect, useMemo, useRef, useState } from "react";
import { featureCopy, projectLine, splitFeatured } from "../../lib/copy";
import { embedUrl, host } from "../../lib/sites";
import useScrub, { between } from "../../hooks/useScrub";
import Drum from "./Drum";
import LiveWindow from "./LiveWindow";
import LoadState from "./LoadState";
import ProjectSheet from "./ProjectSheet";

/** True from the first time the element comes within half a screen of the window. */
function useNear(ref) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "50% 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}

function Feature({ project, flip, onOpen }) {
  const article = useRef(null);
  const title = useRef(null);
  const tagline = useRef(null);
  const frame = useRef(null);
  const text = useRef(null);
  const near = useNear(article);
  const copy = featureCopy(project);
  const site = host(project.live_url);

  // Same move as the About section: the words cross behind, then the screen steps aside for the text.
  useScrub(article, (p) => {
    const vw = window.innerWidth / 100;
    const wide = window.innerWidth >= 1024;
    const aside = between(p, 0.24, 0.46);
    title.current.style.transform = `translateX(calc(-50% + ${(24 - p * 90 - aside * 150) * vw}px))`;
    tagline.current.style.transform = `translateX(calc(-50% + ${(-24 + p * 90 + aside * 150) * vw}px))`;

    const box = frame.current;
    const x = wide ? aside * (flip ? -1 : 1) * (48 * vw - box.offsetWidth / 2 - 0.8 * vw) : 0;
    let y = 0;
    let fit = 1;
    if (!wide) {
      // Moves up under the bar, and shrinks to whatever height the text leaves free.
      const top = 68;
      const free = text.current.offsetTop - top - 14;
      fit = Math.min(1, free / box.offsetHeight);
      y = aside * (top + (box.offsetHeight * fit) / 2 - box.offsetTop);
      fit = 1 + (fit - 1) * aside;
    }
    box.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${(0.82 + 0.18 * between(p, -0.7, 0)) * fit})`;
    box.style.setProperty("--read", between(p, 0.05, 1));

    const shown = between(p, 0.34, 0.5);
    text.current.style.opacity = shown;
    text.current.style.pointerEvents = shown > 0.5 ? "" : "none";
    text.current.style.setProperty("--rise", `${(1 - shown) * 50}px`);
  });

  return (
    <article ref={article} className="relative h-[270svh]">
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div aria-hidden="true" className="feature-name display">
          <p ref={title} className="text-pop">{project.title}</p>
          <p ref={tagline}>{copy.tagline}</p>
        </div>
        <div ref={frame} className="feature-window">
          <LiveWindow
            project={project}
            live={near}
            onPick={embedUrl(project) ? undefined : () => onOpen(project)}
            pickLabel={`How ${project.title} was built`}
          />
        </div>
        <div ref={text} className="feature-text" data-flip={flip || undefined}>
          <h3 className="display text-3xl lg:text-[min(4.4vw,4.6rem)] text-pop mb-2 lg:mb-6">{project.title}</h3>
          <p className="text-lg lg:text-[min(1.75vw,1.8rem)] leading-snug font-medium mb-3 lg:mb-7">{projectLine(project)}</p>
          <ul className="mb-4 lg:mb-9 lg:text-xl">
            {copy.facts.map((fact) => (
              <li key={fact} className="rule py-1.5 lg:py-2.5">{fact}</li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-5 lg:gap-x-7 gap-y-3 text-base lg:text-lg font-bold">
            <button type="button" onClick={() => onOpen(project)} className="button button-hero">How it was built</button>
            {site && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="link">{site}</a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

const NONE = [];

export default function Work({ projects, failed, retry }) {
  const [open, setOpen] = useState(null);
  const all = projects || NONE;
  const ids = all.map((p) => p.id).join();

  const [featured, others] = useMemo(
    () => splitFeatured(all),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a refetch returns the same projects in a new array
    [ids],
  );

  return (
    <section id="work" data-tone="deep" aria-labelledby="work-title" className="relative z-10 text-deep-ink -mt-[48svh]">
      {/* Laid over the end of the hero, which is solid navy by the time this scrolls in. */}
      <div className="h-[48svh] px-5 md:px-10 pt-[14svh]">
        <h2 id="work-title" className="display text-5xl md:text-8xl max-w-[11em]">Products I&rsquo;m proud of</h2>
      </div>
      <div className="bg-deep pb-[14vw]">
        {!projects && <LoadState what="projects" failed={failed} retry={retry} />}
        {featured.map((project, i) => (
          <Feature key={project.id} project={project} flip={i % 2 === 1} onOpen={setOpen} />
        ))}
        {others.length > 0 && <Drum projects={others} onOpen={setOpen} />}
      </div>
      {open && <ProjectSheet project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
