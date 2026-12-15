import React from "react";
import ElasticText from "./ElasticText";

const SURNAME = [..."KHATIWADA"];

export default function Footer({ profile }) {
  const links = [
    ["GitHub", profile?.github_url || "https://github.com/Prashant8Khatiwada"],
    ["LinkedIn", profile?.linkedin_url || "https://www.linkedin.com/in/prashant-khatiwada-a0b99a184/"],
  ];
  return (
    <footer className="bg-hero text-hero-ink px-4 md:px-8 pb-6 overflow-hidden">
      <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 px-1 md:px-2 mb-6 font-semibold">
        <div className="flex gap-7">
          {links.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="stretch from-left py-1" data-text={label}>
              {label}
            </a>
          ))}
        </div>
        <p className="py-1">© {new Date().getFullYear()} Prashant Khatiwada</p>
      </div>
      <ElasticText letters={SURNAME} />
    </footer>
  );
}
