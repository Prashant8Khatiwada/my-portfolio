import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { EMAIL } from "./ContactForm";
import ElasticText from "./ElasticText";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  ["Work", "work"],
  ["About", "about"],
  ["Experience", "experience"],
  ["Contact", "contact"],
].map(([label, id]) => ({ label, id, letters: [...label.toUpperCase()] }));

/** Phones only: the links fill the screen, opening out from the menu button. */
function PhoneMenu({ open, active, onClose }) {
  // Stays mounted until the closing animation ends, then stops costing anything.
  const [mounted, setMounted] = useState(false);
  if (open && !mounted) setMounted(true);

  return (
    <div
      id="phone-menu"
      className="phone-menu md:hidden"
      data-open={open}
      onTransitionEnd={(e) => e.target === e.currentTarget && !open && setMounted(false)}
    >
      {mounted && (
        <>
          <ul>
            {LINKS.map(({ label, id, letters }, i) => (
              <li key={id} style={{ "--i": i }}>
                <a href={`#${id}`} onClick={onClose} aria-label={label} aria-current={active === id || undefined}>
                  <ElasticText letters={letters} maxHeight={0.165} />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
            <a href={`mailto:${EMAIL}`} className="link">Email me</a>
            <a href={`${process.env.PUBLIC_URL}/CV/Prashant_Khatiwada_Fullstack.pdf`} download className="link">Download CV</a>
          </div>
        </>
      )}
    </div>
  );
}

export default function Nav() {
  const { theme } = useTheme();
  const header = useRef(null);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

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

  // Phones tint their own toolbar to match.
  useEffect(() => {
    const color = getComputedStyle(document.querySelector(".site")).getPropertyValue("--hero").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [theme]);

  // While the menu is open, the page behind it can't be scrolled or tabbed into.
  useEffect(() => {
    if (!open) return undefined;
    const page = document.querySelectorAll("main, footer");
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    const onKey = (e) => e.key === "Escape" && close();
    page.forEach((el) => el.setAttribute("inert", ""));
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      page.forEach((el) => el.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header ref={header} data-tone="clear" data-menu={open || undefined} className="nav fixed inset-x-0 top-0 z-50">
      <nav aria-label="Main">
        <div className="relative z-10 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-4 px-5 md:px-10 h-14 text-lg font-semibold">
          <Logo />
          <div className="hidden md:flex gap-7 lg:gap-10">
            {LINKS.map(({ label, id }) => (
              <a key={id} href={`#${id}`} className="nav-link" aria-current={active === id || undefined}>{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-5 md:justify-self-end">
            <ThemeToggle />
            <button
              type="button"
              className="menu-button md:hidden"
              aria-expanded={open}
              aria-controls="phone-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <PhoneMenu open={open} active={active} onClose={() => setOpen(false)} />
      </nav>
    </header>
  );
}
