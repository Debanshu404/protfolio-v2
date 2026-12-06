import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  transitionConfig,
  getPrefersReducedMotion,
  isMobileViewport,
} from "@/config/transitionConfig";
import { useLoaderDone } from "@/context/LoaderContext";

gsap.registerPlugin(ScrollTrigger);

/**
 * SectionTransition Component
 * 
 * Delivers clean, rock-solid, subtle section transitions:
 * 1. ENTRANCE: Fades in and softly rises 24-32px at ~18% visibility (animate once).
 * 2. CLEAR PROPS: Upon entrance completion, clears inline opacity and transform so
 *    the DOM returns to 100% natural CSS. Scrolling up will NEVER glitch or hide text!
 * 3. CONNECTOR: 1px hairline divider in theme border token drawing left-to-right.
 * 
 * Accessibility & Performance:
 * - Reduced motion: Instant reveal, zero movement.
 * - Mobile: Distances and durations halved for instant responsiveness.
 * - Zero layout shift: Only transform and opacity animated.
 */
export function SectionTransition({
  children,
  id,
  sectionIndex = 0,
  showConnector = false,
  className = "",
}) {
  const loaderDone = useLoaderDone();
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const dividerRef = useRef(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const contentEl = contentRef.current;
    if (!loaderDone || !sectionEl || !contentEl) return;

    const reduce = getPrefersReducedMotion();
    const isMobile = isMobileViewport();

    // Respect prefers-reduced-motion: clean, instant presentation
    if (reduce) {
      gsap.set(contentEl, { opacity: 1, y: 0, scale: 1 });
      if (dividerRef.current) {
        gsap.set(dividerRef.current, { scaleX: 1, opacity: 1 });
      }
      return;
    }

    const { entrance, connector } = transitionConfig;
    const yOffset = isMobile ? entrance.distanceMobile : entrance.distanceDesktop;
    const duration = isMobile ? entrance.durationMobile : entrance.durationDesktop;

    const ctx = gsap.context(() => {
      // 1. SECTION CONNECTOR: 1px hairline divider draws in from left to right (once)
      if (dividerRef.current && showConnector) {
        gsap.fromTo(
          dividerRef.current,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: connector.duration,
            ease: connector.ease,
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      // 2. ENTRANCE: Smooth, one-time reveal that clears props upon completion
      // so scrolling back up will NEVER glitch, clip, or hide texts!
      gsap.fromTo(
        contentEl,
        { opacity: 0, y: yOffset, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: Math.max(duration, 0.8),
          ease: entrance.ease,
          scrollTrigger: {
            trigger: sectionEl,
            start: entrance.threshold || "top 85%",
            once: true,
          },
          onComplete: () => {
            // Strips inline opacity & transform so the DOM has natural 100% CSS visibility forever
            gsap.set(contentEl, { clearProps: "opacity,transform" });
          },
        }
      );
    }, sectionEl);

    // Hard safety guarantee: ensure section content can never stay stuck hidden past 4s
    const safetyReveal = setTimeout(() => {
      gsap.set(contentEl, { clearProps: "opacity,transform" });
      if (dividerRef.current) gsap.set(dividerRef.current, { scaleX: 1, opacity: 1 });
    }, 4000);

    return () => {
      clearTimeout(safetyReveal);
      ctx.revert();
    };
  }, [sectionIndex, showConnector, loaderDone]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-transparent text-[#F4F4F5] overflow-visible ${className}`}
    >
      {/* 1px Hairline Section Connector (Token: rgba(76, 82, 101, 0.3)) */}
      {showConnector && (
        <div className="w-full max-w-5xl mx-auto px-4 mb-12 sm:mb-16 pointer-events-none select-none">
          <div
            ref={dividerRef}
            className="w-full h-px bg-[rgba(76,82,101,0.3)] will-change-transform"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Stage (Zero layout shift, pure transform/opacity) */}
      <div
        ref={contentRef}
        className="max-w-7xl mx-auto relative z-10 will-change-[opacity,transform]"
      >
        {children}
      </div>
    </section>
  );
}

export default SectionTransition;
