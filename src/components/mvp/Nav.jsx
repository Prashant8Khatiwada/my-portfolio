import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";

const LINKS = [
  ["Work", "work"],
  ["About", "about"],
  ["Experience", "experience"],
  ["Contact", "contact"],
];

export default function Nav() {
  const { theme, toggleTheme } = useTheme();
  const header = useRef(null);
  const [active, setActive] = useState("");
  const other = theme === "dark" ? "Day" : "Night";

  // The bar takes the colours of whatever section is underneath it.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      const passed = (line) =>
        [...document.querySelectorAll("[data-tone]:not(header)")].filter((s) => s.getBoundingClientRect().top <= line).pop();
      header.current.dataset.tone = passed(28)?.dataset.tone || "clear";
      setActive(passed(window.innerHeight * 0.5)?.closest("section[id]")?.id || "");
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header ref={header} data-tone="clear" className="nav fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Main"
        className="flex items-center justify-between gap-4 px-5 md:px-10 h-14 text-base md:text-lg font-semibold"
      >
        <a href="#home" className="hidden md:block">Prashant Khatiwada</a>
        <div className="flex gap-4 md:gap-10">
          {LINKS.map(([label, id]) => (
            <a key={id} href={`#${id}`} className="nav-link" aria-current={active === id || undefined}>
              {label}
            </a>
          ))}
        </div>
        <button type="button" onClick={toggleTheme} aria-label={`Switch to ${other.toLowerCase()} colours`} className="nav-link">
          {other}
        </button>
      </nav>
    </header>
  );
}
