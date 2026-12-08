import { useEffect } from "react";
import { Header } from "@/components/Header";
import { startMotion } from "@/lib/motion";
import { SideNav } from "@/components/nav/SideNav";
import { Activity } from "@/components/sections/Activity";
import { navLinks } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { TechStack } from "@/components/sections/TechStack";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { Certificates } from "@/components/sections/Certificates";
import { Interests } from "@/components/sections/Interests";
import { MusicTaste } from "@/components/sections/MusicTaste";
import { Contact } from "@/components/sections/Contact";

const sectionIds = navLinks.map((link) => link.id);

export default function App() {
  const active = useActiveSection(sectionIds);
  useEffect(() => startMotion(), []);
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-btn bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div aria-hidden="true" className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-accent" />
      <SideNav active={active} />
      <div className="lg:pl-64">
        <Header active={active} />
        <main id="main">
          <Hero />
          <TechStack />
          <Projects />
          <Experience />
          <Skills />
          <Certificates />
          <Interests />
          <Activity />
          <MusicTaste />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
