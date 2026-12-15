import React from "react";
import { motion } from "framer-motion";
import { fadeIn, slideUp } from "../../lib/animations";
import ME from "../../assets/about-me.webp";
import { ArrowRight } from "lucide-react";

export default function About({ profile }) {
  const title = profile?.about_title || "About Me";
  const subtitle = profile?.about_subtitle || "Get To Know Me";
  const desc1 = profile?.about_description_1 || "I have a strong curiosity and creative mindset that drives me to find innovative solutions and question the way things are done. Passionate React developer skilled at creating polished and effective web solutions.";
  const desc2 = profile?.about_description_2 || "I am deeply committed to keeping up with the latest advancements in the ever-changing React ecosystem and continuously improving my skills.";

  return (
    <section id="about" className="py-24 bg-card/50">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row-reverse items-center gap-12 md:gap-16">
          {/* Image */}
          <motion.div
            initial={fadeIn.initial}
            whileInView={fadeIn.animate}
            viewport={{ once: true }}
            transition={fadeIn.transition}
            className="w-full md:w-1/2"
          >
            <div className="max-w-md mx-auto pt-10 rounded-3xl overflow-hidden border-4 border-primary/20 bg-gradient-to-b from-primary/30 to-accent/10">
              <img
                src={ME}
                alt="Prashant Khatiwada"
                className="block w-4/5 mx-auto origin-bottom hover:scale-105 transition-transform duration-500"
              />
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={slideUp.initial}
            whileInView={slideUp.animate}
            viewport={{ once: true }}
            transition={slideUp.transition}
            className="w-full md:w-1/2 text-center md:text-left"
          >
            <h2 className="text-sm font-bold text-primary tracking-widest uppercase mb-2">
              {subtitle}
            </h2>
            <h3 className="text-3xl md:text-4xl font-bold mb-6">{title}</h3>

            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              {desc1}
            </p>

            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {desc2}
            </p>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
            >
              Let's Talk
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
