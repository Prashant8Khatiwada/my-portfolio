import React, { useMemo, useRef, useState } from "react";
import { getProjectColors, getProjectImage } from "../../lib/assetFallbacks";
import { points, projectLine } from "../../lib/copy";
import useScene from "../../hooks/useScene";
import useScrub from "../../hooks/useScrub";
import ElasticText from "./ElasticText";
import LoadState from "./LoadState";
import ProjectSheet, { host } from "./ProjectSheet";
import Drum from "./Drum";

/** Splits a long title into two lines of about the same length. */
export function titleLines(title) {
  const words = title.toUpperCase().split(" ");
  if (title.length < 15 || words.length < 2) return [words.join(" ")];
  let best = 1;
  const longest = (cut) => Math.max(words.slice(0, cut).join(" ").length, words.slice(cut).join(" ").length);
  for (let cut = 2; cut < words.length; cut++) if (longest(cut) < longest(best)) best = cut;
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export const sceneItem = (project) => ({
  title: project.title,
  image: getProjectImage(project.title, project.image_url),
  colors: getProjectColors(project.title),
});

function Feature({ project, index, stage, live, onOpen }) {
  const article = useRef(null);
  const poster = useRef(null);
  const lines = useMemo(() => titleLines(project.title).map((line) => [...line]), [project.title]);
  const image = getProjectImage(project.title, project.image_url);
  const site = host(project.live_url);

  useScrub(article, (p) => {
    stage.at[index] = p;
    const box = poster.current;
    // Its CSS puts left and top at its centre.
    stage.boxes[index] = { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight };
  });

  return (
    // The name sits under the 3D canvas and the text over it, each pinned in its own layer.
    <article ref={article} className="relative h-[210svh]">
      <h3 className="sr-only">{project.title}</h3>
      <div className="absolute inset-0 z-0">
        <div className="sticky top-0 h-[100svh] px-4 md:px-8 pt-[13svh] lg:pt-[10svh] text-pop">
          {lines.map((letters) => (
            <ElasticText key={letters.join("")} letters={letters} maxHeight={lines.length > 1 ? 0.24 : 0.44} />
          ))}
        </div>
      </div>
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="sticky top-0 h-[100svh] flex flex-col justify-end lg:flex-row lg:items-end lg:justify-between gap-5 px-5 md:px-10 pb-8 lg:pb-12">
          <button
            ref={poster}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onOpen(project)}
            className="poster pointer-events-auto"
          >
            {image && <img src={image} alt="" className={live ? "invisible" : ""} />}
          </button>
          <p className="lg:w-[22%] text-xl lg:text-2xl leading-snug font-medium pointer-events-auto">{projectLine(project)}</p>
          <div className="lg:w-[21%] flex flex-row-reverse lg:flex-col justify-end lg:justify-start items-center lg:items-start gap-x-7 gap-y-5 text-lg font-bold pointer-events-auto">
            {site && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="link">{site}</a>
            )}
            <button type="button" onClick={() => onOpen(project)} className="button button-hero">How it was built</button>
          </div>
        </div>
      </div>
    </article>
  );
}

const NONE = [];

export default function Work({ projects, failed, retry }) {
  const [open, setOpen] = useState(null);
  const canvas = useRef(null);

  // Projects written up in three or more points get their own scene; the rest go on the drum.
  const all = projects || NONE;
  const ids = all.map((p) => p.id).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a refetch returns the same projects in a new array
  const [featured, others] = useMemo(() => [all.filter((p) => points(p).length >= 3), all.filter((p) => points(p).length < 3)], [ids]);
  const items = useMemo(() => featured.map(sceneItem), [featured]);
  const stage = useRef({
    at: [],
    boxes: [],
    // CSS measures from the top left; the scene measures from the middle with y going up.
    box(i) {
      const { x, y, w, h } = this.boxes[i];
      return { x: x - canvas.current.clientWidth / 2, y: canvas.current.clientHeight / 2 - y, w, h };
    },
  }).current;
  const live = useScene(canvas, "createPosters", items, stage);

  return (
    <section id="work" data-tone="deep" aria-labelledby="work-title" className="relative z-10 text-deep-ink -mt-[48svh]">
      {/* Laid over the end of the hero, which is solid navy by the time this scrolls in. */}
      <div className="h-[48svh] px-5 md:px-10 pt-[14svh]">
        <h2 id="work-title" className="display text-5xl md:text-8xl max-w-[11em]">Products I built from end to end</h2>
      </div>
      <div className="bg-deep pb-[14vw]">
      {!projects && <LoadState what="projects" failed={failed} retry={retry} />}
      <div className="relative">
        <div className="absolute inset-0 z-10 pointer-events-none">
          <canvas ref={canvas} aria-hidden="true" className="sticky top-0 block w-full h-[100svh]" />
        </div>
        {featured.map((project, i) => (
          <Feature key={project.id} project={project} index={i} stage={stage} live={live} onOpen={setOpen} />
        ))}
      </div>
      {others.length > 0 && <Drum projects={others} onOpen={setOpen} />}
      </div>
      {open && <ProjectSheet project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
