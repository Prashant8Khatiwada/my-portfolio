import React, { useState } from "react";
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
  const [tool, setTool] = useState("Next.js");
  const used = projectsUsing(tool, projects);

  return (
    <section id="skills" aria-labelledby="skills-title" className="px-5 md:px-10 py-20 md:py-28">
      <h2 id="skills-title" className="display text-5xl md:text-7xl mb-4">What I work with</h2>
      <p className="text-xl text-soft mb-12 max-w-prose">
        Pick an underlined tool to see where I&rsquo;ve used it. The wider a line is set, the more at home I am there.
      </p>
      {!skills && <LoadState what="tools" failed={failed} retry={retry} />}
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          {(skills || []).map((group) => {
            // Proficiency 75-100 maps onto the typeface's own width range, 75-125.
            const width = Math.min(125, Math.max(75, 75 + ((group.proficiency ?? 80) - 75) * 2.5));
            return (
              <div key={group.id}>
                <h3 className="text-soft font-semibold mb-1">{group.category}</h3>
                <p className="text-2xl md:text-4xl font-bold leading-snug" style={{ fontStretch: `${width}%` }}>
                  {(group.description || "").split(",").map((raw, i, all) => {
                    const name = raw.trim();
                    const known = projectsUsing(name, projects).length > 0;
                    return (
                      <React.Fragment key={name}>
                        {known ? (
                          <button
                            type="button"
                            aria-pressed={tool === name}
                            onClick={() => setTool(name)}
                            onMouseEnter={() => setTool(name)}
                            className={`underline decoration-[3px] underline-offset-[6px] ${tool === name ? "text-rhodo" : "decoration-line hover:decoration-current"}`}
                          >
                            {name}
                          </button>
                        ) : (
                          name
                        )}
                        {i < all.length - 1 && ", "}
                      </React.Fragment>
                    );
                  })}
                </p>
              </div>
            );
          })}
        </div>
        {used.length > 0 && (
          <div aria-live="polite" className="lg:col-span-4 lg:sticky lg:top-24 self-start border-l-[6px] border-rhodo pl-6">
            <p className="text-soft font-semibold mb-2">I used {tool} on</p>
            <ul className="text-2xl font-bold leading-snug">
              {used.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
