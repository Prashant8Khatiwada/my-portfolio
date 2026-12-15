import React, { useRef } from "react";
import useScrub, { between, prefersStill } from "../../hooks/useScrub";
import { EMAIL } from "./ContactForm";
import ElasticText from "./ElasticText";

const SURNAME = [..."KHATIWADA"];

export default function Footer({ profile }) {
  const footer = useRef(null);
  const name = useRef(null);
  const elsewhere = [
    ["GitHub", profile?.github_url || "https://github.com/Prashant8Khatiwada"],
    ["LinkedIn", profile?.linkedin_url || "https://www.linkedin.com/in/prashant-khatiwada-a0b99a184/"],
  ];

  // The surname starts flat and stands up as the page ends.
  useScrub(footer, () => {
    const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
    const near = 1 - left / (window.innerHeight * 0.75);
    footer.current.style.setProperty("--swell", 1 - between(near, 0.35, 1));
    if (prefersStill()) return;
    name.current.style.transform = `scaleY(${0.1 + 0.9 * between(near, 0, 0.75)})`;
  });

  return (
    <footer ref={footer} data-tone="hero" className="swell relative z-10 bg-hero text-hero-ink pt-[12vw] lg:pt-[9vw] overflow-clip">
      <div className="px-5 md:px-10 grid grid-cols-2 lg:grid-cols-2 gap-x-10 gap-y-8">
        <div className="max-lg:col-span-2">
          <p className="display text-5xl md:text-8xl mb-7">Let&rsquo;s build something.</p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-lg font-bold">
            <a href={`mailto:${EMAIL}`} className="button">Email me</a>
            <a href={`${process.env.PUBLIC_URL}/CV/Prashant_Khatiwada_Fullstack.pdf`} download className="link">Download CV</a>
          </div>
        </div>
        <div className="max-lg:col-span-2 flex lg:justify-end gap-14 md:gap-20 text-xl font-semibold">
          <ul className="space-y-2">
            {["Work", "About", "Experience", "Contact"].map((label) => (
              <li key={label}><a href={`#${label.toLowerCase()}`} className="nav-link">{label}</a></li>
            ))}
          </ul>
          <ul className="space-y-2">
            {elsewhere.map(([label, href]) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="nav-link">{label}</a></li>
            ))}
            <li><a href="#home" className="nav-link">Back to top</a></li>
          </ul>
        </div>
      </div>
      <div ref={name} className="origin-bottom mt-10 md:mt-16 px-4 md:px-8">
        <ElasticText letters={SURNAME} />
      </div>
      <p className="px-5 md:px-10 pt-5 pb-5 font-semibold">© {new Date().getFullYear()} Prashant Khatiwada, Kathmandu</p>
    </footer>
  );
}
