import React from "react";
import "./site.css";
import Nav from "./components/mvp/Nav";
import Hero from "./components/mvp/Hero";
import Work from "./components/mvp/Work";
import About from "./components/mvp/About";
import Services from "./components/mvp/Services";
import Experience from "./components/mvp/Experience";
import Skills from "./components/mvp/Skills";
import Testimonials from "./components/mvp/Testimonials";
import ContactForm from "./components/mvp/ContactForm";
import Footer from "./components/mvp/Footer";
import SEO from "./components/mvp/SEO";
import { useAnalytics } from "./hooks/useAnalytics";
import {
  useProfile,
  useProjects,
  useServices,
  useSkills,
  useTestimonials,
  useTimeline,
} from "./hooks/usePortfolio";

export default function App() {
  useAnalytics();
  const { data: profile } = useProfile();
  const projects = useProjects();
  const { data: services } = useServices();
  const timeline = useTimeline();
  const skills = useSkills();
  const { data: testimonials } = useTestimonials();

  return (
    <div className="site">
      <SEO />
      <Nav />
      <main>
        <Hero profile={profile} />
        <Work projects={projects.data} failed={projects.failed} retry={projects.retry} />
        <About profile={profile} />
        <Services services={services} />
        <Experience timeline={timeline.data} failed={timeline.failed} retry={timeline.retry} />
        <Skills skills={skills.data} failed={skills.failed} retry={skills.retry} projects={projects.data} />
        <Testimonials testimonials={testimonials} />
        <ContactForm />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
