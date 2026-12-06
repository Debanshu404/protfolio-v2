import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Hero } from "@/components/sections/Hero";
import { PinnedShowcase } from "@/components/sections/PinnedShowcase";
import { TechStackBento } from "@/components/sections/TechStackBento";
import { Experience } from "@/components/sections/Experience";
import { Showcase } from "@/components/showcase/Showcase";
import { Contact } from "@/components/sections/Contact";
import { SectionTransition } from "@/components/shared/SectionTransition";

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== "undefined") {
  window.gsap = gsap;
  window.ScrollTrigger = ScrollTrigger;
}

export function Home({ introFinished = false }) {
  const mainRef = useRef(null);

  return (
    <main
      ref={mainRef}
      className="relative flex flex-col bg-transparent text-[#F4F4F5] overflow-x-clip isolate"
    >
      {/* 0. Hero Section: "HI, I'M DEBANSHU." */}
      <Hero introFinished={introFinished} />

      {/* 1. Centerpiece Systems Showcase Sequence */}
      <PinnedShowcase />

      {/* 2. Organized Technical Skills Matrix */}
      <TechStackBento />

      {/* 3. Internships & Working Products Story Stage (MindBrain + Torq + UPI Sathi) */}
      <Experience />

      {/* 4. 3D Cylindrical Project Showcase (Featured Work) */}
      <Showcase id="featured-work" />

      {/* 5. Contact Section */}
      <SectionTransition id="contact" sectionIndex={4}>
        <Contact />
      </SectionTransition>
    </main>
  );
}

export default Home;