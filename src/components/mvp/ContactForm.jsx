import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import { supabase } from "../../lib/supabase";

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
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle, loading, success, error
  const time = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit" });

  const field = (name) => ({
    name,
    required: true,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    className: "field",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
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

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-hero text-hero-ink px-5 md:px-10 pt-20 md:pt-28 pb-16">
      <h2 id="contact-title" className="display text-5xl md:text-8xl mb-12 md:mb-16">Write to me</h2>
      <div className="grid lg:grid-cols-12 gap-14">
        <form onSubmit={handleSubmit} className="lg:col-span-7 text-2xl md:text-3xl leading-snug space-y-6">
          <label className="block">
            Hi Prashant, I&rsquo;m
            <input type="text" autoComplete="name" placeholder="your name" {...field("name")} />
          </label>
          <label className="block">
            and I&rsquo;d like to talk about
            <textarea rows={3} placeholder="a role, a project, a problem" {...field("message")} />
          </label>
          <label className="block">
            You can reach me at
            <input type="email" autoComplete="email" placeholder="you@company.com" {...field("email")} />
          </label>
          <button type="submit" disabled={status === "loading"} className="bg-hero-ink text-hero px-7 py-4 text-2xl font-bold disabled:opacity-60">
            <span className="stretch" data-text="Send message">{status === "loading" ? "Sending…" : "Send message"}</span>
          </button>
          <p role="status" className="text-xl font-semibold min-h-[1.5em]">
            {status === "success" && "Message sent. I’ll reply by email."}
            {status === "error" && `That didn’t send. Please email me at ${EMAIL} instead.`}
          </p>
        </form>
        <div className="lg:col-span-5 text-xl space-y-6">
          <p>
            <a href={`mailto:${EMAIL}`} className="font-bold underline decoration-2 underline-offset-4 break-all">{EMAIL}</a>
            <br />
            <a href="tel:+9779762713987" className="font-bold underline decoration-2 underline-offset-4">+977 9762713987</a>
          </p>
          <p>
            It&rsquo;s {time} in Kathmandu, {timeGap(-new Date().getTimezoneOffset())}.
          </p>
        </div>
      </div>
    </section>
  );
}
