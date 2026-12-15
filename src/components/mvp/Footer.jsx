import React, { useRef } from "react";
import useScrub, { between, prefersStill } from "../../hooks/useScrub";
import ElasticText from "./ElasticText";

const SURNAME = [..."KHATIWADA"];

export default function Footer({ profile }) {
  const name = useRef(null);
  // The surname starts squashed flat and stands up as the page ends.
  useScrub(name, () => {
    if (prefersStill()) return;
    const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
    name.current.style.transform = `scaleY(${0.12 + 0.88 * between(1 - left / (window.innerHeight * 0.5), 0, 1)})`;
  });
  const links = [
    ["GitHub", profile?.github_url || "https://github.com/Prashant8Khatiwada"],
    ["LinkedIn", profile?.linkedin_url || "https://www.linkedin.com/in/prashant-khatiwada-a0b99a184/"],
  ];
  return (
    <footer className="relative z-10 bg-hero text-hero-ink px-4 md:px-8 pb-6 overflow-hidden">
      <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 px-1 md:px-2 mb-6 font-semibold">
        <div className="flex gap-7">
          {links.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="link">
              {label}
            </a>
          ))}
        </div>
        <p className="py-1">© {new Date().getFullYear()} Prashant Khatiwada</p>
      </div>
      <div ref={name} className="origin-bottom">
        <ElasticText letters={SURNAME} />
      </div>
    </footer>
  );
}
