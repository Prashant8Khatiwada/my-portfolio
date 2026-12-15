import React, { useRef } from "react";
import ME from "../../assets/about-me.webp";
import { reword } from "../../lib/copy";
import useScrub, { between } from "../../hooks/useScrub";

const FALLBACK = "I build the whole product, from the database schema to the last pixel that moves.";

export default function About({ profile, services }) {
  const wrap = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const photo = useRef(null);
  const bio = useRef(null);
  const paragraphs = [reword(profile?.about_description_1) || FALLBACK, reword(profile?.about_description_2)].filter(Boolean);

  useScrub(wrap, (p) => {
    const vw = window.innerWidth / 100;
    const out = between(p, 0.36, 0.58);
    wrap.current.style.setProperty("--swell", 1 - between(p, -0.5, 0));
    // The two lines cross behind him, then leave on opposite sides.
    top.current.style.transform = `translateX(${(14 - p * 60 - out * 130) * vw}px)`;
    bottom.current.style.transform = `translateX(${(-26 + p * 60 + out * 140) * vw}px)`;
    const rise = (1 - between(p, -0.6, 0.05)) * 35;
    const aside = window.innerWidth >= 1024 ? out * 24 * vw : 0;
    photo.current.style.transform = `translate(calc(-50% + ${aside}px), ${rise}%)`;

    const words = bio.current.querySelectorAll("span");
    const lit = ((p - 0.5) / 0.36) * words.length;
    bio.current.style.visibility = p < 0.42 ? "hidden" : "";
    words.forEach((word, i) => {
      word.style.opacity = between(p, 0.44, 0.54) * Math.min(1, Math.max(0.16, lit - i));
    });
  });

  return (
    <section id="about" aria-labelledby="about-title" className="relative z-10">
      <h2 id="about-title" className="sr-only">About me: intern in 2022, senior by 2025</h2>
      <div ref={wrap} data-tone="ground" className="swell relative h-[330svh] bg-ground text-ink">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div aria-hidden="true" className="display whitespace-nowrap text-[min(21vw,30svh)] lg:text-[min(17vw,34svh)] leading-[0.86] pt-[12svh]">
            <p ref={top} className="w-max">Intern in 2022.</p>
            <p ref={bottom} className="w-max">Senior by 2025.</p>
          </div>
          <img
            ref={photo}
            src={ME}
            alt="Prashant Khatiwada looking off to the left"
            width="932"
            height="1200"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[50svh] lg:h-[84svh] w-auto max-w-none"
          />
          <div
            ref={bio}
            className="absolute left-5 right-5 top-[11svh] lg:top-1/2 lg:-translate-y-1/2 lg:left-10 lg:right-auto lg:w-[52vw] text-[min(5.6vw,2.9svh)] lg:text-[min(2.7vw,4.6svh)] font-semibold leading-[1.22] space-y-[0.7em]"
          >
            {paragraphs.map((text) => (
              <p key={text}>
                {text.split(" ").map((word, i) => (
                  <React.Fragment key={i}>
                    <span>{word}</span>{" "}
                  </React.Fragment>
                ))}
              </p>
            ))}
          </div>
        </div>
      </div>

      {services?.length > 0 && (
        <div id="services" data-tone="ground" className="bg-ground text-ink">
          <h2 className="display text-5xl md:text-8xl px-5 md:px-10 pt-[10svh] pb-[8svh]">What you can hire me for</h2>
          {/* Each service slides over the last and leaves its title showing, warming towards the next section. */}
          <ol>
            {services.map((service, i) => (
              <li
                key={service.id}
                style={{
                  "--row": i,
                  background: `color-mix(in srgb, var(--hero) ${(i / Math.max(services.length - 1, 1)) * 100}%, var(--ground))`,
                }}
                className="service"
              >
                <h3 className="service-title">{service.title}</h3>
                <p className="text-xl md:text-[min(2.7vw,2.6rem)] font-medium leading-snug service-text">{reword(service.description)}</p>
              </li>
            ))}
            {/* Holds the finished stack on screen for a moment. */}
            <li aria-hidden="true" className="h-[30svh] bg-hero" />
          </ol>
        </div>
      )}
    </section>
  );
}
