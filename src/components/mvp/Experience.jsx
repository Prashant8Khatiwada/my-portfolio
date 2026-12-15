import React, { useRef } from "react";
import { reword } from "../../lib/copy";
import useScrub, { between, prefersStill } from "../../hooks/useScrub";
import LoadState from "./LoadState";

const parseMonth = (text) => {
  const [month, year] = text.trim().split(/\s+/);
  return new Date(`${month} 1, ${year}`).getTime();
};

/** "Jan 2024 - Dec 2024" to [start, end] timestamps, or null if it isn't in that form. */
export function parseRange(text = "", now = Date.now()) {
  const [from, to = ""] = text.split(/\s+[-–—]\s+/);
  const start = parseMonth(from);
  const end = /present|now/i.test(to) ? now : parseMonth(to);
  return Number.isNaN(start) || Number.isNaN(end) ? null : [start, end];
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const READ = 0.65; // share of the scroll spent on the jobs; the rest is the dive into the year
const THIS_YEAR = new Date().getFullYear();

export default function Experience({ timeline, failed, retry }) {
  const wrap = useRef(null);
  const stage = useRef(null);
  const year = useRef(null);
  const roll = useRef(null);
  const track = useRef(null);

  // Oldest first, so scrolling moves forward through the years.
  const jobs = (timeline || [])
    .filter((item) => item.type === "work")
    .map((item) => ({ ...item, range: parseRange(item.year) }))
    .sort((a, b) => (a.range?.[0] ?? 0) - (b.range?.[0] ?? 0));
  const starts = jobs.map((job) => (job.range ? new Date(job.range[0]).getFullYear() : THIS_YEAR));

  useScrub(wrap, (p) => {
    if (!track.current) return;
    const last = jobs.length - 1;
    const step = READ / jobs.length;
    let panel = 0;
    let shown = starts[0];
    for (let i = 1; i <= last; i++) {
      const t = between(p, step * (i - 0.3), step * (i + 0.12));
      panel += t;
      shown += t * (starts[i] - starts[i - 1]);
    }
    shown += between(p, step * (last + 0.35), READ) * (THIS_YEAR - starts[last]);
    track.current.style.transform = `translateX(${-panel * 100}vw)`;
    // shortcut: only the last digit rolls, upgrade when the timeline spans two decades
    roll.current.style.transform = `translateY(${-(shown % 10) * 10}%)`;

    const dive = between(p, READ + 0.01, 0.95);
    track.current.style.opacity = 1 - between(dive, 0, 0.25);
    year.current.style.setProperty("--dive", between(dive, 0.1, 0.55));
    wrap.current.dataset.tone = dive > 0.75 ? "deep" : "clear";
    if (prefersStill()) {
      year.current.style.opacity = 1 - dive;
      return;
    }
    // Aim at the solid left stem of the 0, so the digit's own ink ends up filling the screen.
    const zero = year.current.children[1];
    const x = zero.offsetLeft + zero.offsetWidth * 0.2;
    const y = zero.offsetTop + zero.offsetHeight * 0.5;
    const dx = (stage.current.offsetWidth / 2 - year.current.offsetLeft - x) * dive;
    const dy = (stage.current.offsetHeight / 2 - year.current.offsetTop - y) * dive;
    year.current.style.transformOrigin = `${x}px ${y}px`;
    year.current.style.transform = `translate(${dx}px, ${dy}px) scale(${42 ** dive})`;
  });

  return (
    <section id="experience" ref={wrap} data-tone="clear" aria-labelledby="experience-title" className="relative bg-hero text-hero-ink h-[520svh]">
      <h2 id="experience-title" className="sr-only">Where I&rsquo;ve worked</h2>
      {!timeline && <div className="sticky top-[40svh]"><LoadState what="jobs" failed={failed} retry={retry} /></div>}
      {jobs.length > 0 && (
        <div ref={stage} className="sticky top-0 h-[100dvh] overflow-hidden">
          <div ref={year} aria-hidden="true" className="year">
            <span>2</span>
            <span>0</span>
            <span>{String(starts[0])[2]}</span>
            <span className="year-window">
              <span ref={roll} className="block">
                {DIGITS.map((d) => <span key={d} className="block">{d}</span>)}
              </span>
            </span>
          </div>
          <ol ref={track} className="absolute bottom-0 left-0 flex pb-[7svh]">
            {jobs.map((job) => (
              <li key={job.id} className="w-screen shrink-0 px-5 md:px-10 grid lg:grid-cols-12 gap-x-10 gap-y-4 items-start lg:items-end lg:content-end">
                <div className="lg:col-span-7">
                  <p className="text-xl md:text-2xl font-semibold mb-2">
                    {job.year.replace(/\s+-\s+/, " to ").replace("Present", "now")}
                  </p>
                  <h3 className="display text-[min(10.5vw,6svh)] lg:text-[min(5vw,9svh)]">{job.title}, {job.company}</h3>
                </div>
                <p className="lg:col-span-5 text-lg md:text-2xl leading-snug max-w-[32em]">{reword(job.description)}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
