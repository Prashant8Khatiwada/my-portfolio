import React, { useMemo, useRef, useState } from "react";
import { getProjectColors, getProjectImage } from "../../lib/assetFallbacks";
import { projectLine } from "../../lib/copy";
import useScene from "../../hooks/useScene";
import useScrub, { clamp } from "../../hooks/useScrub";
import ElasticText from "./ElasticText";

/** Which screen faces forward, 0 to count - 1. It rests on each one before turning to the next. */
export function drumTurn(progress, count) {
  const at = clamp(progress) * (count - 1);
  const whole = Math.floor(at);
  const t = clamp((at - whole - 0.2) / 0.6);
  return whole + t * t * (3 - 2 * t);
}

export default function Drum({ projects, onOpen }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const state = useRef({ turn: 0, enter: 0 }).current;
  const [active, setActive] = useState(0);
  const items = useMemo(
    () =>
      projects.map((p) => ({
        title: p.title,
        image: getProjectImage(p.title, p.image_url),
        colors: getProjectColors(p.title),
      })),
    [projects],
  );
  const live = useScene(canvas, "createDrum", items, state);
  const project = projects[active];
  const letters = useMemo(() => [...project.title.toUpperCase()], [project.title]);

  useScrub(wrap, (p) => {
    state.enter = clamp(1 + p * 4);
    state.turn = drumTurn(p, projects.length);
    setActive(Math.round(state.turn));
  });

  const goTo = (i) => {
    const box = wrap.current.getBoundingClientRect();
    const room = box.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + box.top + (i / (projects.length - 1)) * room });
  };

  return (
    <div ref={wrap} style={{ height: `${100 + projects.length * 32}svh` }} className="relative mt-[10svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <h2 className="absolute z-20 top-[9svh] left-5 md:left-10 text-xl font-semibold">And {projects.length} more</h2>
        <div key={project.id} aria-hidden="true" className="drum-name absolute inset-x-0 top-[15svh] lg:top-[12svh] px-4 md:px-8 text-pop">
          <ElasticText letters={letters} maxHeight={0.3} />
        </div>
        {!live && items[active].image && (
          <img src={items[active].image} alt="" className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[78%] lg:w-[48%]" />
        )}
        <canvas ref={canvas} aria-hidden="true" onClick={() => onOpen(project)} className="absolute inset-0 w-full h-full cursor-pointer" />
        <div className="absolute inset-x-0 bottom-0 px-5 md:px-10 pb-8 lg:pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8 pointer-events-none">
          <div className="lg:w-[30%] pointer-events-auto">
            <p className="text-xl lg:text-2xl leading-snug font-medium mb-5 min-h-[4em] lg:min-h-0">{projectLine(project)}</p>
            <button type="button" onClick={() => onOpen(project)} className="button button-hero text-lg font-bold">
              Open {project.title}
            </button>
          </div>
          <ul className="max-lg:sr-only grid grid-cols-3 gap-x-8 gap-y-0.5 pointer-events-auto font-medium">
            {projects.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => goTo(i)} aria-current={i === active || undefined} className="index-link">
                  {p.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
