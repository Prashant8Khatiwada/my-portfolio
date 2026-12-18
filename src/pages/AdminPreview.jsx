import React, { useEffect, useState } from "react";
import "../site.css";
import Hero from "../components/mvp/Hero";
import About from "../components/mvp/About";
import Work from "../components/mvp/Work";
import Services from "../components/mvp/Services";
import Experience from "../components/mvp/Experience";
import Skills from "../components/mvp/Skills";
import Testimonials from "../components/mvp/Testimonials";

/**
 * Runs inside the admin's live-preview iframe. The editor posts draft content here and
 * this renders the real public section with it, so what you see is what visitors get,
 * including the site's own breakpoints and theme.
 */
function Section({ section, data }) {
  switch (section) {
    case "hero":
      return <Hero profile={data.profile} />;
    case "about":
      return <About profile={data.profile} />;
    case "projects":
      // Work tucks its heading under the end of the hero, which is navy by then.
      return (
        <div className="bg-deep pt-[48svh]">
          <Work key={data.version} projects={data.projects} />
        </div>
      );
    case "services":
      return <Services services={data.services} />;
    case "timeline":
      return <Experience timeline={data.timeline} />;
    case "skills":
      return <Skills skills={data.skills} projects={data.projects} />;
    case "testimonials":
      return <Testimonials testimonials={data.testimonials} />;
    default:
      return null;
  }
}

export default function AdminPreview() {
  const [state, setState] = useState(null);

  useEffect(() => {
    document.title = "Preview";
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || !e.data || typeof e.data !== "object") return;
      if (e.data.type === "preview:update") setState({ section: e.data.section, data: e.data.data || {} });
      if (e.data.type === "preview:theme") {
        document.documentElement.classList.remove("light", "dark");
        document.documentElement.classList.add(e.data.theme === "dark" ? "dark" : "light");
      }
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: "preview:ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!state) return <div className="site min-h-screen" />;

  return (
    <div className="site min-h-screen">
      <main>
        <Section section={state.section} data={state.data} />
      </main>
      {/* Room to scroll the section's last animation through to the end. */}
      <div className="h-[60vh] bg-ground" aria-hidden="true" />
    </div>
  );
}
