import React from "react";
import { reword, SERVICE_INCLUDES, withBackend } from "../../lib/copy";
import ServiceArt from "./ServiceArt";

/** Cards that slide over each other and leave their titles showing, warming towards the next section. */
export default function Services({ services: saved }) {
  const services = withBackend(saved);
  if (!services?.length) return null;
  return (
    <section id="services" data-tone="ground" aria-labelledby="services-title" className="relative z-10 bg-ground text-ink">
      <h2 id="services-title" className="display text-5xl md:text-8xl px-5 md:px-10 pt-[12svh] pb-[8svh]">What you can hire me for</h2>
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
            <div className="service-body">
              <div>
                <p className="text-lg md:text-[min(2.2vw,3.9svh)] leading-snug font-medium">{reword(service.description)}</p>
                <ul className="mt-4 md:mt-7 md:text-xl font-semibold">
                  {(SERVICE_INCLUDES[service.title.trim().toLowerCase()] || []).map((item) => (
                    <li key={item} className="rule py-1.5 md:py-2">{item}</li>
                  ))}
                </ul>
              </div>
              <ServiceArt title={service.title} />
            </div>
          </li>
        ))}
        {/* Holds the finished stack on screen for a moment. */}
        <li aria-hidden="true" className="h-[30svh] bg-hero" />
      </ol>
    </section>
  );
}
