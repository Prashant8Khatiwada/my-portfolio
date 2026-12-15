import React, { useState } from "react";
import { getTestimonialAvatar } from "../../lib/assetFallbacks";

export default function Testimonials({ testimonials }) {
  const [active, setActive] = useState(0);
  if (!testimonials?.length) return null;
  const person = testimonials[active] || testimonials[0];
  const company = /[a-z]/i.test(person.company || "") ? person.company : "";

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="bg-rhodo text-ground py-20 md:py-28">
      <h2 id="testimonials-title" className="display text-5xl md:text-7xl px-5 md:px-10 mb-10 md:mb-14">
        What colleagues say
      </h2>
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 px-5 md:px-10">
        <div className="flex gap-2 h-[300px] md:h-[440px]">
          {testimonials.map((t, i) => {
            const photo = getTestimonialAvatar(t.name, t.avatar_url);
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={i === active}
                aria-label={`Read what ${t.name} says`}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                style={{ flexGrow: i === active ? 4 : 1 }}
                className="basis-0 min-w-0 overflow-hidden bg-ink text-ground font-extrabold text-4xl transition-[flex-grow] duration-500 ease-out"
              >
                {photo ? <img src={photo} alt="" loading="lazy" className="w-full h-full object-cover object-top" /> : t.name[0]}
              </button>
            );
          })}
        </div>
        <figure aria-live="polite" className="flex flex-col justify-between gap-8 lg:min-h-[440px]">
          <blockquote className="text-xl md:text-[1.7rem] leading-snug font-medium">{person.content}</blockquote>
          <figcaption>
            <span className="block text-3xl font-extrabold">{person.name}</span>
            {[person.role, company].filter(Boolean).join(", ")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
