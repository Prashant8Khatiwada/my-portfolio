import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import useScrub, { between } from "../../hooks/useScrub";

const EMPTY = { name: "", email: "", message: "" };
export const EMAIL = "prashantkhatiwada554@gmail.com";
const KATHMANDU_OFFSET = 345; // minutes ahead of UTC

/** How far Kathmandu is from a visitor, given their own offset in minutes ahead of UTC. */
export function timeGap(visitorOffset) {
  const gap = KATHMANDU_OFFSET - visitorOffset;
  if (gap === 0) return "the same time as where you are";
  const hours = Math.floor(Math.abs(gap) / 60);
  const minutes = Math.abs(gap) % 60;
  const amount = [hours && `${hours} h`, minutes && `${minutes} min`].filter(Boolean).join(" ");
  return `${amount} ${gap > 0 ? "ahead of" : "behind"} you`;
}

export default function ContactForm() {
  const section = useRef(null);
  const card = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle, loading, success, error
  // Set after loading, because the page's HTML is written at build time.
  const [clock, setClock] = useState({ time: "", gap: "" });
  useEffect(() => {
    const now = new Date();
    setClock({
      time: now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit" }),
      gap: timeGap(-now.getTimezoneOffset()),
    });
  }, []);

  useScrub(section, (p) => {
    const entered = 1 + p * Math.max(section.current.offsetHeight / window.innerHeight - 1, 1);
    section.current.style.setProperty("--swell", 1 - between(entered, 0.2, 0.9));
    card.current.style.transform = `rotate(${-9 + 12 * between(entered, 0.6, 1.8)}deg)`;
  });

  const field = (name) => ({
    name,
    required: true,
    value: form[name],
    onChange: (e) => {
      setForm({ ...form, [name]: e.target.value });
      if (status !== "loading") setStatus("idle");
    },
    className: "field",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const { supabase } = await import("../../lib/supabase");
      await emailjs.send(
        process.env.REACT_APP_EMAILJS_SERVICE_ID,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
        form,
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY,
      );
      const { error } = await supabase.from("messages").insert(form);
      if (error) throw error;
      setStatus("success");
      setForm(EMPTY);
    } catch (error) {
      console.error("Contact form:", error);
      setStatus("error");
    }
  };

  const first = form.name.trim().split(" ")[0];
  return (
    <section id="contact" ref={section} data-tone="deep" aria-labelledby="contact-title" className="swell relative z-10 bg-deep text-deep-ink px-5 md:px-10 pt-[18svh] pb-[calc(14vw_+_5rem)]">
      <h2 id="contact-title" className="display text-[15.5vw] whitespace-nowrap text-pop mb-5 md:mb-8">Write to me</h2>
      <p className="text-xl md:text-3xl font-medium leading-snug max-w-[30em] mb-12 md:mb-20">
        Hiring, or got something to build? Fill in the blanks and the postcard writes itself.
      </p>
      <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
        <form onSubmit={handleSubmit} className="text-2xl md:text-4xl leading-snug space-y-8">
          <label className="block">
            Hi Prashant, I&rsquo;m
            <input type="text" autoComplete="name" placeholder="your name" {...field("name")} />
          </label>
          <label className="block">
            and I&rsquo;d like to talk about
            <textarea rows={2} placeholder="a role, a project, a problem" {...field("message")} />
          </label>
          <label className="block">
            You can reach me at
            <input type="email" autoComplete="email" placeholder="you@company.com" {...field("email")} />
          </label>
          <button type="submit" disabled={status === "loading"} className="button button-hero text-2xl font-bold disabled:opacity-60">
            {status === "loading" ? "Sending…" : "Send it"}
          </button>
          <p role="status" className="text-xl font-semibold min-h-[1.5em]">
            {status === "success" && "It’s on its way. I’ll reply by email."}
            {status === "error" && `That didn’t send. Please email me at ${EMAIL} instead.`}
          </p>
        </form>
        <div>
          <div ref={card} aria-hidden="true" className="postcard-tilt">
            <div className="postcard" data-sent={status === "success" || undefined}>
              <p className="postcard-message">{form.message || "Dear Prashant, we have a role we think you’d like…"}</p>
              <div className="postcard-address">
                <svg viewBox="0 0 120 140" className="stamp">
                  <rect x="4" y="4" width="112" height="132" strokeDasharray="7 6" />
                  <circle cx="84" cy="42" r="13" className="fill-a" />
                  <path className="fill-ink" d="M14 100 46 48l16 24 12-15 32 43Z" />
                  <path className="fill-b" d="m46 48-12 20 9 6 6-6 6 7 5-6Z" />
                  <text x="60" y="124" textAnchor="middle">{clock.time}</text>
                </svg>
                <p>Prashant Khatiwada</p>
                <p>Kathmandu, Nepal</p>
                <p>From {first || "you"}</p>
              </div>
            </div>
          </div>
          <p className="mt-10 text-lg md:text-xl">
            Or directly: <a href={`mailto:${EMAIL}`} className="link font-bold [overflow-wrap:anywhere]">{EMAIL}</a>,{" "}
            <a href="tel:+9779762713987" className="link font-bold whitespace-nowrap">+977 9762713987</a>.
            <br />
            {clock.time ? `It’s ${clock.time} here, ${clock.gap}.` : "\u00a0"}
          </p>
        </div>
      </div>
    </section>
  );
}
