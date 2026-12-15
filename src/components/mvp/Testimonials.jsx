import React, { useRef } from "react";
import { getTestimonialAvatar } from "../../lib/assetFallbacks";
import useScrub, { between, clamp } from "../../hooks/useScrub";

/** Where the row of people stands: it waits on each one while their words are read. */
export function peopleAt(progress, count) {
  const at = clamp(progress) * count;
  const whole = Math.min(Math.floor(at), count - 1);
  const t = whole === count - 1 ? 0 : clamp((at - whole - 0.68) / 0.32);
  return { turn: whole + t * t * (3 - 2 * t), person: whole, read: clamp((at - whole) / 0.6) };
}

export default function Testimonials({ testimonials }) {
  const wrap = useRef(null);
  const track = useRef(null);
  const count = testimonials?.length || 0;

  useScrub(wrap, (p) => {
    if (!count) return;
    const vw = window.innerWidth / 100;
    const { turn, person, read } = peopleAt(p, count);
    wrap.current.style.setProperty("--swell", 1 - between(p, -0.25, 0));
    track.current.style.transform = `translateX(${-turn * 100}vw)`;
    [...track.current.children].forEach((panel, i) => {
      const off = i - turn;
      const [name, photo] = panel.children;
      // The name travels further than the photo in front of it, so the two slide past each other.
      name.style.transform = `translateX(${off * 55 * vw}px)`;
      photo.firstChild.style.transform = `translateX(${off * -14}%) scale(1.3)`;
      const words = panel.querySelectorAll("blockquote span");
      const lit = (i < person ? 1 : i > person ? 0 : read) * words.length;
      words.forEach((word, n) => (word.style.opacity = clamp(lit - n + 6, 0.28, 1)));
    });
  });

  return (
    // The section stays mounted while the quotes load, so scrolling is wired up before they arrive.
    <section id="testimonials" ref={wrap} data-tone="ground" aria-labelledby="testimonials-title" style={count ? { height: `${100 + count * 80}svh` } : undefined} className={`relative z-10 bg-ground text-ink ${count ? "swell" : ""}`}>
      {count > 0 && (<div className="sticky top-0 h-[100svh] overflow-hidden">
        <h2 id="testimonials-title" className="sr-only">What people I&rsquo;ve worked with say</h2>
        <ul ref={track} className="flex h-full">
          {testimonials.map((t) => {
            const photo = getTestimonialAvatar(t.name, t.avatar_url);
            const company = /[a-z]/i.test(t.company || "") ? t.company : "";
            return (
              <li key={t.id} className="person">
                <p aria-hidden="true" className="display person-name" style={{ "--letters": t.name.split(" ")[0].length }}>{t.name.split(" ")[0]}</p>
                <div className="person-photo">
                  {photo ? <img src={photo} alt="" loading="lazy" /> : <span />}
                </div>
                <figure className="person-words">
                  <blockquote>
                    {t.content.split(" ").map((word, i) => (
                      <React.Fragment key={i}>
                        <span>{word}</span>{" "}
                      </React.Fragment>
                    ))}
                  </blockquote>
                  <figcaption>
                    <strong className="block text-2xl md:text-3xl font-extrabold">{t.name}</strong>
                    {[t.role, company].filter(Boolean).join(", ")}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>)}
    </section>
  );
}
