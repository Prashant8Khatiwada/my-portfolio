import React from "react";
import ME from "../../assets/about-me.webp";

const plural = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;

// stats_experience holds a start date; older rows hold a plain number.
export function yearsSince(value, now = Date.now()) {
  if (!value) return null;
  const start = new Date(value).getTime();
  if (!/-/.test(value) || Number.isNaN(start)) return value;
  return Math.max(0, Math.floor((now - start) / (365.25 * 864e5)));
}

export default function About({ profile, projectCount, services }) {
  const years = yearsSince(profile?.stats_experience);
  const facts = [
    years && plural(years, "year", "years"),
    projectCount && plural(projectCount, "project", "projects"),
    profile?.stats_clients && plural(profile.stats_clients, "client", "clients"),
  ].filter(Boolean);

  return (
    <section id="about" aria-labelledby="about-title" className="bg-horizon text-horizon-ink overflow-hidden">
      <div className="grid md:grid-cols-12 gap-x-10 px-5 md:px-10 pt-20 md:pt-28">
        <div className="md:col-span-7 md:pb-28">
          <h2 id="about-title" className="display text-6xl md:text-[clamp(4rem,8.4vw,8rem)] mb-8 md:mb-12">
            {facts.length
              ? facts.map((fact, i) => (
                  <span key={fact} className="block">
                    {fact}
                    {i < facts.length - 1 ? "," : "."}
                  </span>
                ))
              : "About me"}
          </h2>
          <div className="text-xl md:text-2xl leading-snug max-w-[34em] space-y-5">
            <p>{profile?.about_description_1}</p>
            <p>{profile?.about_description_2}</p>
          </div>
        </div>
        <img
          src={ME}
          alt="Prashant Khatiwada looking off to the left"
          width="932"
          height="1200"
          loading="lazy"
          className="md:col-span-5 self-end w-[85%] md:w-full max-w-[560px] mx-auto mt-10 md:mt-0"
        />
      </div>
      {services?.length > 0 && (
        <div id="services" className="bg-ground text-ink px-5 md:px-10 py-20 md:py-28">
          <h2 className="display text-4xl md:text-6xl mb-12">What you can hire me for</h2>
          <dl className="grid sm:grid-cols-2 gap-x-12 gap-y-10 md:gap-y-14">
            {services.map((service) => (
              <div key={service.id}>
                <dt className="text-2xl md:text-4xl font-extrabold leading-tight mb-2">{service.title}</dt>
                <dd className="text-soft max-w-prose">{service.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
