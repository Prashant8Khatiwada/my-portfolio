import React, { useState } from "react";
import ME from "../../assets/hero-me.webp";
import ElasticText from "./ElasticText";

const SCRIPTS = {
  en: { letters: [..."PRASHANT"], lang: "en", swap: "नेपालीमा" },
  // Split by syllable: Devanagari conjuncts break if separated.
  ne: { letters: ["प्र", "शा", "न्त"], lang: "ne", swap: "In English" },
};

export default function Hero({ profile }) {
  const [script, setScript] = useState("en");
  const { letters, lang, swap } = SCRIPTS[script];
  const name = profile?.name || "Prashant Khatiwada";
  const title = profile?.title || "Frontend Developer";
  const description =
    profile?.description ||
    "I build the whole product, from the database schema to the last pixel that moves.";
  const availability = profile?.availability_status || "Available for freelance work";

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-hero text-hero-ink flex flex-col lg:h-[calc(100svh-3.5rem)] lg:min-h-[620px] lg:max-h-[1000px]"
    >
      <h1 className="sr-only">
        {name}, {title}
      </h1>
      <div className="px-4 md:px-8 pt-8 md:pt-10">
        <div className="h-[17vw] md:h-[16vw] flex items-center">
          <ElasticText key={script} letters={letters} lang={lang} className="w-full" maxSize={script === "ne" ? window.innerWidth * 0.2 : undefined} />
        </div>
        <div className="flex justify-end mt-2">
          <button
            type="button"
            onClick={() => setScript(script === "en" ? "ne" : "en")}
            lang={script === "en" ? "ne" : "en"}
            className="underline decoration-2 underline-offset-4 font-semibold py-1"
          >
            {swap}
          </button>
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col lg:flex-row lg:justify-between lg:items-end gap-8 px-5 md:px-10 pt-6 lg:pb-12">
        <div className="lg:w-[27%]">
          <p className="display text-3xl lg:text-4xl mb-4">{title} in Kathmandu</p>
          <p className="max-w-sm">{description}</p>
        </div>
        <div className="lg:w-[24%] flex flex-col items-start gap-4">
          <p className="max-w-xs">{availability}.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 items-center text-xl font-bold">
            <a href="#work" className="bg-hero-ink text-hero px-5 py-3">
              <span className="stretch" data-text="See the work">See the work</span>
            </a>
            <a
              href={`${process.env.PUBLIC_URL}/CV/Prashant_Khatiwada_Fullstack.pdf`}
              download
              className="underline decoration-2 underline-offset-4 py-3"
            >
              Download CV
            </a>
          </div>
        </div>
      </div>

      <img
        src={ME}
        alt={`${name}, in sunglasses and a navy bomber jacket`}
        width="1200"
        height="1200"
        fetchpriority="high"
        className="pointer-events-none select-none relative mx-auto mt-2 w-[112%] max-w-none -ml-[3%] md:w-[620px] md:mx-auto lg:m-0 lg:absolute lg:bottom-0 lg:left-1/2 lg:-translate-x-[48%] lg:w-auto lg:h-[78%]"
      />
    </section>
  );
}
