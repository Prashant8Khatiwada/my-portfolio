import React, { useRef } from "react";
import { aboutHeadline, reword } from "../../lib/copy";
import useScrub, { between } from "../../hooks/useScrub";

// Served from public/ under fixed, named addresses, so image search keeps the same URL across builds.
const ME = `${process.env.PUBLIC_URL}/images/prashant-khatiwada-about.webp`;
const ME_SMALL = `${process.env.PUBLIC_URL}/images/prashant-khatiwada-about-560.webp`;

const FALLBACK = "I build the whole product, from the database schema to the last pixel that moves.";

export default function About({ profile }) {
  const wrap = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const photo = useRef(null);
  const bio = useRef(null);
  const [lineTop, lineBottom] = aboutHeadline(profile);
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
      <h2 id="about-title" className="sr-only">About me: {lineTop} {lineBottom}</h2>
      <div ref={wrap} data-tone="ground" className="swell relative h-[330svh] bg-ground text-ink">
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          <div aria-hidden="true" className="display whitespace-nowrap text-[min(21vw,30svh)] lg:text-[min(17vw,34svh)] leading-[0.86] pt-[12svh]">
            <p ref={top} className="w-max">{lineTop}</p>
            <p ref={bottom} className="w-max">{lineBottom}</p>
          </div>
          <img
            ref={photo}
            src={ME}
            srcSet={`${ME_SMALL} 560w, ${ME} 932w`}
            sizes="(min-width: 1024px) 66vh, 39vh"
            loading="lazy"
            alt="Prashant Khatiwada, full stack and frontend developer, looking off to the left"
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

    </section>
  );
}
