import React from "react";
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

export default function Experience({ timeline, failed, retry }) {
  const jobs = (timeline || [])
    .filter((item) => item.type === "work")
    .map((item) => ({ ...item, range: parseRange(item.year) }));
  const ranges = jobs.map((j) => j.range).filter(Boolean);
  const first = Math.min(...ranges.map((r) => r[0]));
  const last = Math.max(...ranges.map((r) => r[1]));
  const at = (time) => ((time - first) / (last - first)) * 100;
  const years = [];
  for (let y = new Date(first).getFullYear() + 1; y <= new Date(last).getFullYear(); y++) years.push(y);

  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-deep text-deep-ink py-20 md:py-28">
      <div className="px-5 md:px-10">
        <h2 id="experience-title" className="display text-5xl md:text-7xl mb-12 md:mb-16">
          Where I&rsquo;ve worked
        </h2>
        {!timeline && <LoadState what="jobs" failed={failed} retry={retry} />}
        <div className="relative">
          <div aria-hidden="true" className="absolute inset-0 font-semibold">
            {years.map((year) => (
              <span
                key={year}
                className="absolute inset-y-0 border-l pl-2"
                style={{ left: `${at(new Date(year, 0, 1).getTime())}%`, borderColor: "color-mix(in srgb, currentColor 22%, transparent)" }}
              >
                {year}
              </span>
            ))}
          </div>
          <ol className="relative pt-10">
            {jobs.map((job, i) => {
              const left = job.range ? at(job.range[0]) : 0;
              const width = job.range ? Math.max(at(job.range[1]) - left, 1) : 100;
              return (
                <li key={job.id} className="pb-12 md:pb-16 last:pb-0">
                  <div aria-hidden="true" className="h-5 md:h-8 mb-5">
                    <div className={`h-full ${i === 0 ? "bg-hero" : "bg-bar"}`} style={{ marginLeft: `${left}%`, width: `${width}%` }} />
                  </div>
                  <div className="relative bg-deep md:w-[45%] md:pl-2 md:ml-[var(--start)]" style={{ "--start": `${Math.min(left, 55)}%` }}>
                    <h3 className="text-3xl md:text-4xl font-extrabold leading-tight">{job.company}</h3>
                    <p className="text-xl font-semibold mb-3">
                      {job.title}, {job.year.replace(/\s+-\s+/, " to ").replace("Present", "now")}
                    </p>
                    {(job.description || "").split("\n").map((line) => (
                      <p key={line} className="mb-2 max-w-prose opacity-85">{line}</p>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
