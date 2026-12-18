import React, { useRef } from "react";
import { reword, rewordTitle } from "../../lib/copy";
import useScrub, { between, prefersStill } from "../../hooks/useScrub";
import ElasticText from "./ElasticText";
import HeroSky from "./HeroSky";

// Served from public/ under fixed, named addresses, so image search keeps the same URL across builds.
const ME = `${process.env.PUBLIC_URL}/images/prashant-khatiwada.webp`;
const ME_SMALL = `${process.env.PUBLIC_URL}/images/prashant-khatiwada-880.webp`;

const NAME = [..."PRASHANT"];
const DIVE = 0.9; // how many screens of scrolling the dive into the jacket lasts

export default function Hero({ profile }) {
  const wrap = useRef(null);
  const stage = useRef(null);
  const letters = useRef(null);
  const copy = useRef(null);
  const photo = useRef(null);
  const veil = useRef(null);
  const name = profile?.name || "Prashant Khatiwada";
  const title = rewordTitle(profile?.title || "Frontend Developer");
  const description =
    reword(profile?.description) ||
    "Full stack and frontend developer. I build the whole product in React, Next.js and Node.js, from the database schema to the last pixel that moves.";
  const availability = profile?.availability_status || "Available for freelance work";

  useScrub(wrap, (p) => {
    const vh = window.innerHeight;
    // On a very short screen the hero is taller than it, so it pins once its bottom edge arrives.
    stage.current.style.top = `${Math.min(0, vh - stage.current.offsetHeight)}px`;
    const room = wrap.current.offsetHeight - vh;
    const t = 1 - (room - p * Math.max(room, vh)) / (DIVE * vh);
    const go = between(t, 0, 0.95);
    const away = between(t, 0, 0.4);
    copy.current.style.transform = `translateY(${away * 90}px)`;
    copy.current.style.opacity = 1 - away;
    copy.current.style.visibility = away === 1 ? "hidden" : "";
    veil.current.style.opacity = between(t, 0.5, 0.82);
    wrap.current.dataset.tone = t > 0.42 ? "deep" : "clear";
    if (prefersStill()) return;
    // Phones keep the whole photo in view; only the name grows, behind him.
    if (window.innerWidth < 1024) {
      letters.current.style.transform = `scaleY(${1 + go * 0.9})`;
      photo.current.style.transform = "";
      return;
    }

    letters.current.style.transform = `translateY(${go * -12}vh) scaleY(${1 + go * 1.1})`;
    // Zoom towards the jacket while sliding it to the middle of the screen.
    const { offsetWidth: w, offsetHeight: h } = photo.current;
    const frame = photo.current.parentElement;
    const cx = frame.offsetLeft + photo.current.offsetLeft + w * 0.36;
    const cy = frame.offsetTop + photo.current.offsetTop + h * 0.76;
    const dx = (stage.current.offsetWidth / 2 - cx) * go;
    const dy = (stage.current.offsetHeight - vh / 2 - cy) * go;
    photo.current.style.transform = `translate(${dx}px, ${dy}px) scale(${16 ** go})`;
  });

  return (
    <section id="home" ref={wrap} data-tone="clear" className="relative">
      <div
        ref={stage}
        className="sticky top-0 overflow-hidden bg-hero text-hero-ink flex flex-col pt-14 h-[100dvh] min-h-[500px] lg:min-h-[620px]"
      >
        <HeroSky />
        <h1 className="sr-only">{name}, {title}: full stack and frontend developer in Kathmandu, Nepal</h1>
        <div ref={letters} className="relative z-[1] px-4 md:px-8 pt-4 lg:pt-10 origin-top">
          <div className="hero-name text-name h-[17vw] md:h-[16vw] flex items-center">
            <ElasticText letters={NAME} className="w-full" />
          </div>
        </div>

        {/* On phones this is a sheet of glass lying over the bottom of the photo. */}
        <div
          ref={copy}
          className="hero-glass z-10 flex flex-col gap-4 lg:relative lg:flex-1 lg:flex-row lg:justify-between lg:items-end lg:gap-8 lg:px-10 lg:pt-10 lg:pb-12"
        >
          <div className="lg:w-[27%]">
            <p className="display text-[min(7.2vw,2.25rem)] lg:text-4xl lg:mb-4">{title} in Kathmandu</p>
            <p className="hero-note max-w-sm text-lg lg:text-xl leading-snug max-lg:mt-3">{description}</p>
          </div>
          <div className="lg:w-[24%] flex flex-col items-start gap-3 lg:gap-4">
            <p className="hero-note max-w-xs">{availability}.</p>
            <div className="flex flex-wrap gap-x-6 gap-y-3 items-center text-xl font-bold">
              <a href="#work" className="button hero-button">See the work</a>
              <a href={`${process.env.PUBLIC_URL}/CV/Prashant_Khatiwada_Fullstack.pdf`} download className="link">
                Download CV
              </a>
            </div>
          </div>
        </div>

        <div className="pointer-events-none select-none relative max-lg:flex-1 max-lg:min-h-0 max-lg:-mt-[5vw] lg:absolute lg:bottom-0 lg:left-1/2 lg:-ml-[37.5svh] lg:w-auto lg:h-[78%]">
          <img
            ref={photo}
            src={ME}
            srcSet={`${ME_SMALL} 880w, ${ME} 1200w`}
            sizes="(min-width: 1024px) 78vh, (min-width: 768px) 620px, 100vw"
            alt={`${name}, software engineer in Kathmandu, Nepal, in sunglasses and a navy bomber jacket`}
            width="1200"
            height="1200"
            fetchpriority="high"
            className="hero-photo relative z-[2] w-full lg:w-auto h-full max-lg:object-cover max-lg:object-[46%_100%] max-w-none origin-[36%_76%]"
          />
        </div>
        <div ref={veil} aria-hidden="true" className="absolute inset-0 z-20 bg-deep opacity-0 pointer-events-none" />
      </div>
      <div aria-hidden="true" style={{ height: `${DIVE * 100}svh` }} />
    </section>
  );
}
