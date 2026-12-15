import React, { useRef, useState } from "react";
import { getTestimonialAvatar } from "../../lib/assetFallbacks";
import useScrub, { between, clamp, prefersStill } from "../../hooks/useScrub";

export default function Testimonials({ testimonials }) {
  const section = useRef(null);
  const rail = useRef(null);
  const [active, setActive] = useState(0);

  useScrub(section, (p) => section.current.style.setProperty("--swell", 1 - between(p, -0.8, -0.1)));
  if (!testimonials?.length) return <div ref={section} />;

  // Cards turn away as they leave the middle.
  const onScroll = () => {
    const { scrollLeft, clientWidth, children } = rail.current;
    let nearest = 0;
    [...children].forEach((card, i) => {
      const off = (card.offsetLeft + card.offsetWidth / 2 - scrollLeft - clientWidth / 2) / clientWidth;
      if (Math.abs(off) < 0.5) nearest = i;
      if (!prefersStill()) card.firstChild.style.transform = `perspective(1400px) rotateY(${clamp(off, -1, 1) * -28}deg)`;
    });
    setActive(nearest);
  };
  const go = (i) => {
    const card = rail.current.children[i];
    rail.current.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - rail.current.clientWidth / 2, behavior: prefersStill() ? "auto" : "smooth" });
  };

  return (
    <section id="testimonials" ref={section} data-tone="ground" aria-labelledby="testimonials-title" className="swell relative z-10 bg-ground text-ink pt-[16svh] pb-[calc(14vw+6svh)]">
      <div className="flex flex-wrap items-end justify-between gap-6 px-5 md:px-10 mb-10 md:mb-14">
        <h2 id="testimonials-title" className="display text-5xl md:text-8xl">People I&rsquo;ve worked with</h2>
        <div className="flex gap-7 text-xl font-bold">
          <button type="button" className="link disabled:opacity-40" disabled={active === 0} onClick={() => go(active - 1)}>Previous</button>
          <button type="button" className="link disabled:opacity-40" disabled={active === testimonials.length - 1} onClick={() => go(active + 1)}>Next</button>
        </div>
      </div>
      <ul ref={rail} onScroll={onScroll} tabIndex={0} aria-label="Testimonials, scrolls sideways" className="rail">
        {testimonials.map((t) => {
          const photo = getTestimonialAvatar(t.name, t.avatar_url);
          const company = /[a-z]/i.test(t.company || "") ? t.company : "";
          return (
            <li key={t.id}>
              <figure className="bg-deep text-deep-ink grid md:grid-cols-[38%_1fr] h-full">
                {photo && <img src={photo} alt="" loading="lazy" className="w-full h-[34svh] md:h-full md:min-h-[62svh] object-cover object-top" />}
                <div className="p-6 md:p-12 flex flex-col justify-between gap-8">
                  <blockquote className="text-lg md:text-[min(2vw,1.9rem)] leading-snug font-medium">{t.content}</blockquote>
                  <figcaption>
                    <span className="display block text-3xl md:text-5xl text-pop mb-2">{t.name}</span>
                    {[t.role, company].filter(Boolean).join(", ")}
                  </figcaption>
                </div>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
