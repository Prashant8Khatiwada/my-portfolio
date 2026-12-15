import React, { useRef, useState } from "react";
import useScrub, { clamp, prefersStill } from "../../hooks/useScrub";
import LoadState from "./LoadState";

// "React.js" and "React" are the same tool; so are "TanStack Query" and "React Query".
const normalise = (name) => {
  const key = name.toLowerCase().replace(/(\.js|\s*css)$/, "").replace(/[^a-z0-9+#]/g, "");
  return { tanstackquery: "reactquery", shadcnui: "shadcn", awss3: "aws", awsamplify: "aws" }[key] || key;
};

export function projectsUsing(tool, projects = []) {
  const key = normalise(tool);
  return projects.filter((p) => (p.tags || []).some((tag) => normalise(tag) === key)).map((p) => p.title);
}

export default function Skills({ skills, projects, failed, retry }) {
  const wrap = useRef(null);
  const rows = useRef([]);
  const [tool, setTool] = useState("Next.js");
  const used = projectsUsing(tool, projects);

  useScrub(wrap, (p, speed) => {
    const lean = prefersStill() ? 0 : clamp(speed * -260, -9, 9);
    rows.current.forEach((row, i) => {
      if (!row) return;
      // Each row slides exactly far enough to show all of itself, every other one backwards.
      const travel = window.innerWidth - row.offsetWidth;
      const t = i % 2 ? 1 - clamp(p) : clamp(p);
      row.style.transform = `translateX(${travel * t}px) skewX(${lean}deg)`;
    });
  });

  return (
    <section id="skills" ref={wrap} data-tone="deep" aria-labelledby="skills-title" className="relative z-10 -mt-[60svh] h-[260svh] bg-deep text-deep-ink pb-[14vw]">
      <div className="sticky top-0 h-[100dvh] overflow-clip flex flex-col justify-between pt-[4.75rem] lg:pt-[11svh] pb-6 lg:pb-8">
        <h2 id="skills-title" className="px-5 md:px-10 text-xl md:text-2xl font-semibold">
          What I build with. Pick a tool to see where I used it.
        </h2>
        {!skills && <LoadState what="tools" failed={failed} retry={retry} />}
        <div>
          {(skills || []).map((group, i) => (
            <ul key={group.id} aria-label={group.category} ref={(node) => (rows.current[i] = node)} className="tools" style={{ zIndex: skills.length - i }}>
              {(group.description || "").split(",").map((raw) => {
                const name = raw.trim();
                return (
                  <li key={name}>
                    {projectsUsing(name, projects).length > 0 ? (
                      <button type="button" aria-pressed={tool === name} onClick={() => setTool(name)} onFocus={() => setTool(name)} onPointerEnter={(e) => e.pointerType === "mouse" && setTool(name)}>
                        {name}
                      </button>
                    ) : (
                      <span>{name}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
        <p aria-live="polite" className="px-5 md:px-10 text-xl md:text-3xl font-semibold leading-snug min-h-[5.6em] md:min-h-[4.2em] lg:min-h-[2.8em]">
          {used.length > 0 && (
            <>
              I used <span className="text-pop">{tool}</span> on {used.join(", ")}.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
