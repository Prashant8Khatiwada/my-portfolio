import React, { useEffect, useRef, useState } from "react";
import { projectLine } from "../../lib/copy";
import { embedUrl, host } from "../../lib/sites";
import { clamp, prefersStill } from "../../hooks/useScrub";
import LiveWindow from "./LiveWindow";

/**
 * Where the ring should be, counted in screens. It follows the scroll exactly while that moves, and
 * once it stops, the screen nearest the front comes to the middle.
 */
export function drumTarget(progress, count, moving) {
  const at = clamp(progress) * (count - 1);
  return moving ? at : Math.round(at);
}

/** Screens standing in a level ring that turns as you scroll. */
export default function Drum({ projects, onOpen }) {
  const wrap = useRef(null);
  const ring = useRef(null);
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState([]);
  const project = projects[active];
  const step = 360 / projects.length;
  // Distance from the middle of the ring to each screen, in screen widths, with a small gap between them.
  const depth = 0.54 / Math.tan(Math.PI / projects.length);

  useEffect(() => {
    const count = projects.length;
    let turn = null;
    let progress = 0;
    let movedAt = 0;
    let frame = 0;

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const box = wrap.current.getBoundingClientRect();
      const p = -box.top / (box.height - window.innerHeight);
      if (p !== progress) movedAt = now;
      progress = p;
      const target = drumTarget(p, count, now - movedAt < 130);
      const before = turn;
      turn = turn === null || prefersStill() ? target : turn + (target - turn) * 0.11;
      if (Math.abs(target - turn) < 0.0005) turn = target;
      if (turn === before) return;

      ring.current.style.transform = `translateZ(calc(var(--w) * ${-depth})) rotateY(${-turn * step}deg)`;
      [...ring.current.children].forEach((panel, i) => {
        const away = Math.abs(((i - turn + count * 1.5) % count) - count / 2);
        panel.style.visibility = away * step > 85 ? "hidden" : "";
        panel.style.setProperty("--dim", Math.min(away, 1) * 0.6);
      });
      setActive(Math.round(turn));
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(wrap.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [projects.length, step, depth]);

  // Load a live site only once its screen has settled at the front.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (wrap.current.getBoundingClientRect().top < window.innerHeight) setVisited((list) => (list.includes(project.id) ? list : [...list, project.id]));
    }, 500);
    return () => clearTimeout(timer);
  }, [project.id]);

  const goTo = (i) => {
    const box = wrap.current.getBoundingClientRect();
    const room = box.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + box.top + (i / Math.max(projects.length - 1, 1)) * room });
  };

  const site = host(project.live_url);
  return (
    <div ref={wrap} style={{ height: `${100 + projects.length * 36}svh` }} className="relative">
      <div className="sticky top-0 h-[100dvh] overflow-hidden flex flex-col pt-[4.5rem] lg:pt-[11svh] pb-6 lg:pb-10">
        <h2 className="display px-5 md:px-10 max-lg:pb-3 text-3xl md:text-6xl">And {projects.length} more</h2>
        <div className="stage">
          <div ref={ring} className="ring">
            {projects.map((p, i) => (
              <div key={p.id} className="ring-panel" inert={i === active ? undefined : ""} style={{ transform: `rotateY(${i * step}deg) translateZ(calc(var(--w) * ${depth}))` }}>
                <LiveWindow
                  project={p}
                  live={visited.includes(p.id)}
                  onPick={embedUrl(p) && i === active ? undefined : () => onOpen(p)}
                  pickLabel={`Open ${p.title}`}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="px-5 md:px-10 grid lg:grid-cols-[1fr_auto] gap-x-16 items-end">
          {/* Room for the longest project, so the ring above stays put when the text changes. */}
          <div key={project.id} className="drum-text flex flex-col justify-end min-h-[13.5rem] md:min-h-0 lg:min-h-[20.25rem] xl:min-h-[14.25rem]">
            <h3 className="display text-3xl lg:text-[min(3.6rem,6.4svh)] lg:whitespace-nowrap text-pop mb-2 lg:mb-3">{project.title}</h3>
            <p className="text-lg lg:text-2xl leading-snug font-medium mb-4 max-w-[34em]">{projectLine(project)}</p>
            <div className="flex flex-wrap items-center gap-x-5 lg:gap-x-7 gap-y-2 text-base lg:text-lg font-bold">
              <button type="button" onClick={() => onOpen(project)} className="button button-hero">How it was built</button>
              {site && <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="link">{site}</a>}
            </div>
          </div>
          <ul className="max-lg:sr-only grid grid-cols-2 gap-x-8 text-lg font-medium">
            {projects.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => goTo(i)} aria-current={i === active || undefined} className="index-link">{p.title}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
