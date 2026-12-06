import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getPrefersReducedMotion } from "@/config/parallax";
import { useLoaderDone } from "@/context/LoaderContext";

gsap.registerPlugin(ScrollTrigger);

// 6 Organized Categories strictly from the resume
const SKILL_DOMAINS = [
  {
    code: "01",
    title: "Frontend Engineering",
    category: "FRONTEND",
    skills: ["React.js", "Redux Toolkit", "Tailwind CSS", "Framer Motion", "Reusable Components"],
  },
  {
    code: "02",
    title: "Backend & Systems",
    category: "BACKEND",
    skills: ["Node.js", "Express.js", "REST APIs", "Socket.io", "Google OAuth", "OTP Auth"],
  },
  {
    code: "03",
    title: "Programming Languages",
    category: "LANGUAGES",
    skills: ["JavaScript (ES6+)", "C++", "HTML5", "CSS3"],
  },
  {
    code: "04",
    title: "Databases & Storage",
    category: "DATABASES",
    skills: ["MongoDB", "Mongoose", "Firebase", "Database Schema"],
  },
  {
    code: "05",
    title: "Workflow & Tooling",
    category: "TOOLS",
    skills: ["Git", "GitHub", "Postman", "Agile / Scrum", "Code Reviews"],
  },
  {
    code: "06",
    title: "Computer Science",
    category: "CORE CS",
    skills: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Functional Programming"],
  },
];

function TechStackBentoComponent() {
  const loaderDone = useLoaderDone();
  const sectionRef = useRef(null);
  const glowRef = useRef(null);
  const headerRef = useRef(null);
  const accentRuleRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!loaderDone || !sectionEl) return;

    const reduce = getPrefersReducedMotion();
    if (reduce) return;

    const ctx = gsap.context(() => {
      // 1. Ambient atmospheric glow swells gently as Stack enters view
      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { opacity: 0.25, scale: 0.88 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.85,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 92%",
              once: true,
            },
          }
        );
      }

      // 2. Crisp section heading glide + expanding cyan accent indicator
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 32, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      if (accentRuleRef.current) {
        gsap.fromTo(
          accentRuleRef.current,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      // 3. Snappy staggered cascade across all 6 Bento skill cards
      gsap.fromTo(
        cardsRef.current,
        { opacity: 0, y: 34, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.56,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, sectionEl);

    // Safety guarantee: never leave cards/header invisible past 3.5s
    const safetyReveal = setTimeout(() => {
      if (glowRef.current) gsap.set(glowRef.current, { opacity: 1, scale: 1 });
      if (headerRef.current) gsap.set(headerRef.current, { opacity: 1, y: 0, scale: 1 });
      if (accentRuleRef.current) gsap.set(accentRuleRef.current, { scaleX: 1, opacity: 1 });
      if (cardsRef.current?.length) gsap.set(cardsRef.current, { opacity: 1, y: 0, scale: 1 });
    }, 3500);

    return () => {
      clearTimeout(safetyReveal);
      ctx.revert();
    };
  }, [loaderDone]);

  return (
    <section
      ref={sectionRef}
      id="stack"
      className="relative w-full py-14 sm:py-22 px-4 sm:px-6 lg:px-8 bg-transparent text-[#F4F4F5] select-none overflow-x-clip"
      aria-label="Technical Skills Matrix"
    >
      {/* Seamless soft radial ambient wash — fades cleanly to transparent with zero horizontal seams */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 will-change-[opacity,transform]"
        style={{
          background:
            "radial-gradient(ellipse 82% 60% at 50% 48%, rgba(56, 189, 248, 0.055), rgba(16, 18, 26, 0.28) 58%, transparent 82%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div
          ref={headerRef}
          className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-11 pb-5 border-b border-white/10 will-change-[opacity,transform]"
        >
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-[#38BDF8] tracking-widest uppercase mb-1.5 sm:mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              <span>// 02 · TECHNICAL CAPABILITIES</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight">
              Stack.
            </h2>
          </div>
          <p className="font-mono text-[11px] sm:text-xs text-zinc-400 sm:text-right max-w-xs leading-relaxed">
            Clean architectural foundations from fullstack web apps to distributed systems.
          </p>
          {/* Animated cyan sweep accent bar sitting directly on header baseline */}
          <div
            ref={accentRuleRef}
            className="pointer-events-none absolute left-0 bottom-[-1px] h-[2px] w-28 sm:w-40 bg-gradient-to-r from-[#38BDF8] via-[#38BDF8]/60 to-transparent will-change-transform"
            aria-hidden="true"
          />
        </div>

        {/* 6 Clean Organized Domain Cards (compact scannable rhythm on mobile, 2x3 grid on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
          {SKILL_DOMAINS.map((domain, idx) => (
            <div
              key={domain.category}
              ref={(el) => (cardsRef.current[idx] = el)}
              className="rounded-2xl border border-white/12 bg-[#161923]/65 p-4 sm:p-5 hover:border-[#38BDF8]/40 transition-colors shadow-sm hover:shadow-[0_4px_24px_rgba(56,189,248,0.08)] group flex flex-col justify-between"
            >
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-zinc-400 mb-1.5 sm:mb-2">
                  <span className="text-[#38BDF8] font-bold">
                    // {domain.code}
                  </span>
                  <span className="text-[10px] sm:text-[11px] tracking-wider uppercase opacity-75">
                    {domain.category}
                  </span>
                </div>
                <h3 className="font-sans font-semibold text-white text-base sm:text-lg mb-3 group-hover:text-[#38BDF8] transition-colors">
                  {domain.title}
                </h3>
              </div>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-2.5 border-t border-white/5">
                {domain.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center text-[11px] sm:text-xs font-mono px-2.5 py-0.5 sm:py-1 rounded-md bg-white/[0.04] border border-white/5 text-zinc-300 hover:text-white hover:border-[#38BDF8]/40 hover:bg-[#38BDF8]/10 transition-colors cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const TechStackBento = React.memo(TechStackBentoComponent);
export default TechStackBento;