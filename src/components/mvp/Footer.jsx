import React, { useRef } from "react";
import useScrub, { between, prefersStill } from "../../hooks/useScrub";
import { EMAIL } from "./ContactForm";
import BackToTop from "./BackToTop";
import ElasticText from "./ElasticText";

const SURNAME = [..."KHATIWADA"];
const COLUMNS = [
  [["Work", "#work"], ["About", "#about"], ["Experience", "#experience"], ["Contact", "#contact"]],
  [
    ["GitHub", null, { field: "github_url", href: "https://github.com/Prashant8Khatiwada" }],
    ["LinkedIn", null, { field: "linkedin_url", href: "https://www.linkedin.com/in/prashant-khatiwada-a0b99a184/" }],
    ["Call me", "tel:+9779762713987"],
    ["Get my CV", `${process.env.PUBLIC_URL}/CV/Prashant_Khatiwada_Fullstack.pdf`, { download: true }],
  ],
];

export default function Footer({ profile }) {
  const footer = useRef(null);
  const name = useRef(null);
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
      <div className="px-5 md:px-10 grid grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] gap-x-5 lg:gap-x-10 gap-y-10">
        <div className="max-lg:col-span-2">
          <p className="display text-5xl md:text-8xl mb-7">Let&rsquo;s build something.</p>
          <a href={`mailto:${EMAIL}`} className="button text-xl font-bold">Email me</a>
        </div>
        {COLUMNS.map((column) => (
          <ul key={column[0][0]}>
            {column.map(([label, href, props]) => (
              <li key={label}>
                <a href={href || profile?.[props.field] || props.href} className="row-link" target={props?.field && "_blank"} rel={props?.field && "noopener noreferrer"} download={props?.download}>
                  {label}
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M5 3h12v12" /></svg>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div ref={name} className="origin-bottom mt-12 lg:mt-40 px-4 md:px-8">
        <BackToTop />
        <ElasticText letters={SURNAME} className="text-name" />
      </div>
      <p suppressHydrationWarning className="px-5 md:px-10 pt-5 pb-5 font-semibold">© {new Date().getFullYear()} Prashant Khatiwada, Kathmandu</p>
    </footer>
  );
}
