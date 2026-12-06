import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoaderDone } from "@/context/LoaderContext";

export const WORD_TEXT = "WORK";
export const SCALE_TARGET = 1.32;
export const Y_TRANSLATE_TARGET = -75;

export function GiantWorkWord({ className = "" }) {
  const loaderDone = useLoaderDone();
  const containerRef = useRef(null);
  const wordRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const word = wordRef.current;
    if (!loaderDone || !container || !word) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const scaleTarget = isMobile ? 1.1 : SCALE_TARGET;
    const yTarget = isMobile ? -32 : Y_TRANSLATE_TARGET;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        word,
        {
          scale: isMobile ? 0.94 : 0.92,
          opacity: 0.72,
          y: isMobile ? 24 : 40,
        },
        {
          scale: scaleTarget,
          opacity: isMobile ? 0.5 : 0.35,
          y: yTarget,
          ease: "none",
          scrollTrigger: {
            id: "showcase-work-monolith",
            trigger: container,
            start: "top 75%",
            end: "bottom 15%",
            scrub: 0.5,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, [loaderDone]);

  return (
    <div
      ref={containerRef}
      id="showcase-work-monolith"
      className={`relative w-full pt-16 pb-8 sm:pt-24 sm:pb-12 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-transparent via-[#000000]/35 to-transparent md:from-transparent md:via-[#000000]/95 md:to-[#000000] -mb-1 select-none z-10 ${className}`}
    >
      {/* Subtle atmospheric ambient glow behind WORK */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[320px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(56, 189, 248, 0.065), transparent)" }}
      />

      {/* Giant Monolithic "WORK" Word */}
      <div className="w-full max-w-7xl mx-auto px-4 flex flex-col items-center text-center">
        <h2
          ref={wordRef}
          aria-label="Selected Production Works"
          className="font-display font-black text-[clamp(3.9rem,18.5vw,22rem)] leading-none tracking-tighter uppercase select-none text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F5]/85 to-[#38BDF8]/20 will-change-transform drop-shadow-[0_10px_35px_rgba(0,0,0,0.85)]"
        >
          {WORD_TEXT}
        </h2>
      </div>
    </div>
  );
}

export default GiantWorkWord;
