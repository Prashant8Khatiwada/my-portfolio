import React, { useEffect, useState } from "react";
import { useTheme } from "../../context/ThemeContext";

const LINKS = [
  ["Work", "work"],
  ["About", "about"],
  ["Experience", "experience"],
  ["Contact", "contact"],
];

export default function Nav() {
  const { theme, toggleTheme } = useTheme();
  const [active, setActive] = useState("");
  const other = theme === "dark" ? "Day" : "Night";

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-hero text-hero-ink">
      <nav
        aria-label="Main"
        className="flex items-center justify-between gap-4 px-5 md:px-10 h-14 text-base md:text-lg font-semibold"
      >
        <a href="#home" className="hidden md:block">
          Prashant Khatiwada
        </a>
        <div className="flex gap-3 md:gap-7">
          {LINKS.map(([label, id]) => (
            <a key={id} href={`#${id}`} className="stretch py-2" data-text={label} aria-current={active === id}>
              {label}
            </a>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${other.toLowerCase()} colours`}
          className="stretch py-2"
          data-text={other}
        >
          {other}
        </button>
      </nav>
    </header>
  );
}
