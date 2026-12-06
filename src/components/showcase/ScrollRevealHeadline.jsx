import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoaderDone } from "@/context/LoaderContext";
import { isExplicitLite } from "@/lib/liteMode";

/* =========================================================================
   NAMED CONSTANTS & CONFIGURATION (Easily customizable copy & parameters)
   ========================================================================= */
const DEFAULT_HEADLINE_LINES = [
  "I BUILD INTERFACES",
  "THAT TURN HEADS —",
  "ONLINE AND BEYOND.",
];

const LABEL_BECAUSE = "BECAUSE";
const LABEL_WHAT_HERE_FOR = "WHAT YOU'RE HERE FOR (I GUESS)";

const PARAGRAPH_TEXT_COL1 =
  "Every millisecond of latency, every jerky frame, and every neglected detail silently erodes user trust.";
const PARAGRAPH_TEXT_COL2 =
  "I engineer high-throughput web applications with fluid motion, rock-solid backend architecture, and verified client impact.";

const HEAT_BAND_WIDTH = 0.09; // Fractional width of the traveling cyan accent band
const SCROLL_DISTANCE = "+=130%"; // Scroll distance for full sweep

export function ScrollRevealHeadline({
  lines = DEFAULT_HEADLINE_LINES,
  className = "",
}) {
  const loaderDone = useLoaderDone();
  const [explicitLite] = useState(() => isExplicitLite());
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const charRefs = useRef([]);

  const fullHeadline = lines.join(" ");

  useEffect(() => {
    const container = containerRef.current;
    const sticky = stickyRef.current;
    if (!loaderDone || !container || !sticky) return;

    const chars = charRefs.current.filter(Boolean);
    const totalChars = chars.length;
    if (totalChars === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const scrubDistance = isMobile ? "+=85%" : SCROLL_DISTANCE;

    if (prefersReducedMotion || explicitLite) {
      chars.forEach((c) => {
        c.style.color = "#F4F2FF";
        c.style.textShadow = "none";
      });
      return;
    }

    // State array avoids redundant style writes when a character stays in the same zone
    const states = new Uint8Array(totalChars); // 0 = dim, 1 = cyan glow, 2 = solid foreground
    const denom = Math.max(1, totalChars - 1);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sticky,
        { opacity: 0.2, y: 28 },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: container,
            start: "top 90%",
            end: "top 25%",
            scrub: 0.45,
          },
        }
      );

      ScrollTrigger.create({
        id: "showcase-headline",
        trigger: container,
        start: isMobile ? "top 18%" : "top top",
        end: scrubDistance,
        pin: sticky,
        scrub: 0.55,
        anticipatePin: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          for (let idx = 0; idx < totalChars; idx++) {
            const charProgress = idx / denom;
            const dist = charProgress - progress;
            const nextState = dist < -HEAT_BAND_WIDTH ? 2 : Math.abs(dist) <= HEAT_BAND_WIDTH ? 1 : 0;

            if (states[idx] !== nextState) {
              states[idx] = nextState;
              const charEl = chars[idx];
              if (nextState === 2) {
                charEl.style.color = "#F4F2FF";
                charEl.style.textShadow = "none";
              } else if (nextState === 1) {
                charEl.style.color = "#38BDF8";
                charEl.style.textShadow = "0 0 12px rgba(56, 189, 248, 0.55)";
              } else {
                charEl.style.color = "rgba(218, 222, 245, 0.44)";
                charEl.style.textShadow = "none";
              }
            }
          }
        },
      });
    }, container);

    return () => ctx.revert();
  }, [lines, loaderDone, explicitLite]);

  charRefs.current = [];

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className}`}
      id="showcase-headline"
    >
      <div
        ref={stickyRef}
        className="min-h-screen w-full flex flex-col justify-center px-4 sm:px-8 md:px-12 max-w-6xl mx-auto py-12 sm:py-16"
      >
        {/* Main Pinned Giant Headline - Responsive pure CSS clamp (zero ResizeObserver reflow) */}
        <h2
          aria-label={fullHeadline}
          className="font-display font-extrabold text-[clamp(1.22rem,4.7vw,3.625rem)] leading-[0.98] tracking-tight uppercase select-none text-left w-full"
        >
          <span aria-hidden="true" className="flex flex-col gap-1 sm:gap-2 w-full">
            {lines.map((line, lineIdx) => {
              const words = line.split(" ");
              return (
                <span key={lineIdx} className="block whitespace-nowrap">
                  {words.map((word, wordIdx) => (
                    <span key={wordIdx} className="inline-block whitespace-nowrap mr-[0.25em]">
                      {word.split("").map((ch, chIdx) => (
                        <span
                          key={chIdx}
                          ref={(el) => {
                            if (el) charRefs.current.push(el);
                          }}
                          className="sc-char"
                          style={{ color: "rgba(218, 222, 245, 0.44)" }}
                        >
                          {ch}
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              );
            })}
          </span>
        </h2>

        {/* 1px Divider Line (matches theme border) */}
        <div className="w-full h-[1px] bg-[rgba(76,82,101,0.3)] mt-8 sm:mt-12 mb-6 sm:mb-8" />

        {/* Narrative Context Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-start w-full">
          {/* Left Column Label */}
          <div className="md:col-span-3 lg:col-span-2">
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#38BDF8] uppercase flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] flex-shrink-0" />
              {LABEL_BECAUSE}
            </span>
          </div>

          {/* Center Two-Column Short Paragraph */}
          <div className="md:col-span-9 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm font-sans text-zinc-300/85 leading-relaxed">
            <p>{PARAGRAPH_TEXT_COL1}</p>
            <p>{PARAGRAPH_TEXT_COL2}</p>
          </div>

          {/* Right Column Context Label */}
          <div className="col-span-1 md:col-span-12 lg:col-span-3 flex lg:justify-end mt-2 lg:mt-0">
            <span className="font-mono text-[10px] sm:text-xs text-zinc-400 tracking-wider uppercase">
              {LABEL_WHAT_HERE_FOR}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScrollRevealHeadline;
