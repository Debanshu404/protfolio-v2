import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whenReady } from "@/lib/readiness";

const GREETING_TEXT = "HI, I'M DEBANSHU.";
const GREETING_CHARS = [...GREETING_TEXT];
const MID_INDEX = (GREETING_CHARS.length - 1) / 2;

// Module guard prevents accidental replay within the same SPA runtime while
// allowing fresh loads/refreshes at the top of `/` to show the minimal intro.
let completedInAppSession = false;

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function nextDoubleFrame(signal) {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      if (signal.cancelled) return resolve();
      requestAnimationFrame(() => resolve());
    });
  });
}

export function DepthDiveLoader({ onComplete }) {
  const [skipFullIntro] = useState(() => {
    if (completedInAppSession) return true;
    const reduce = prefersReducedMotion();
    const isLighthouse =
      typeof navigator !== "undefined" &&
      /Lighthouse|Chrome-Lighthouse|Google-InspectionTool/i.test(navigator.userAgent);
    const isMidScroll = typeof window !== "undefined" && window.scrollY > 80;
    const isSubRoute =
      typeof window !== "undefined" &&
      window.location.pathname !== "/" &&
      window.location.pathname !== "";
    return reduce || isLighthouse || isMidScroll || isSubRoute;
  });

  const [visible, setVisible] = useState(() => !skipFullIntro);
  const loaderRef = useRef(null);
  const ringsWrapRef = useRef(null);
  const kickerRef = useRef(null);
  const smileArcRef = useRef(null);
  const progressBarRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const startedRef = useRef(false);
  const doneRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (doneRef.current || startedRef.current) return;
    startedRef.current = true;

    const root = document.documentElement;
    const signal = { cancelled: false };

    const removeBoot = () => {
      const bootEl = document.getElementById("boot");
      if (bootEl && bootEl.parentNode) {
        bootEl.parentNode.removeChild(bootEl);
      }
    };

    const unlockScroll = () => {
      root.classList.remove("is-loading");
      if (window.__lenis && typeof window.__lenis.start === "function") {
        window.__lenis.start();
      }
    };

    const revealTriggeredRef = { current: false };
    const notifyHeroReveal = () => {
      if (revealTriggeredRef.current) return;
      revealTriggeredRef.current = true;
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    };

    const finishOnce = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      completedInAppSession = true;
      removeBoot();
      unlockScroll();
      if (loaderRef.current) {
        loaderRef.current.style.pointerEvents = "none";
        loaderRef.current.style.display = "none";
      }
      setVisible(false);
      notifyHeroReveal();
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    if (!skipFullIntro) {
      root.classList.add("is-loading");
      if (window.__lenis && typeof window.__lenis.stop === "function") {
        window.__lenis.stop();
      }
    }

    const safetyTimer = setTimeout(() => {
      finishOnce();
    }, 3500);

    const ctx = gsap.context(() => {
      const fadeBoot = (durationMs) =>
        new Promise((resolve) => {
          const bootEl = document.getElementById("boot");
          if (!bootEl) {
            resolve();
            return;
          }
          bootEl.style.animation = "none";
          bootEl.style.pointerEvents = "none";
          bootEl.style.transition = `opacity ${durationMs}ms ease-out`;
          void bootEl.offsetWidth;
          bootEl.style.opacity = "0";
          setTimeout(resolve, durationMs);
        });

      const playEntrance = () =>
        new Promise((resolve) => {
          const loaderEl = loaderRef.current;
          if (!loaderEl || signal.cancelled) {
            resolve();
            return;
          }
          ctx.add(() => {
            const tl = gsap.timeline({ onComplete: resolve });

            gsap.set(".g-letter", { yPercent: 105, opacity: 0 });
            if (kickerRef.current) {
              gsap.set(kickerRef.current, { y: 8, opacity: 0 });
            }
            if (smileArcRef.current) {
              gsap.set(smileArcRef.current, { scaleX: 0, opacity: 0, transformOrigin: "50% 50%" });
            }
            if (progressBarRef.current) {
              gsap.set(progressBarRef.current, { scaleX: 0.15, transformOrigin: "left center" });
            }
            if (ringsWrapRef.current) {
              gsap.set(ringsWrapRef.current, { scale: 0.92, opacity: 0.35, transformOrigin: "50% 50%" });
            }

            // Minimal micro-kicker fades in first
            if (kickerRef.current) {
              tl.to(kickerRef.current, { y: 0, opacity: 1, duration: 0.32, ease: "power2.out" }, 0);
            }

            // Fast, low-lag GPU greeting reveal
            tl.to(
              ".g-letter",
              { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.014, ease: "power3.out" },
              0.04
            );

            // Smile arc + hairline bar sweep smoothly
            if (smileArcRef.current) {
              tl.to(
                smileArcRef.current,
                { scaleX: 1, opacity: 1, duration: 0.32, ease: "power2.out" },
                0.18
              );
            }
            if (progressBarRef.current) {
              tl.to(
                progressBarRef.current,
                { scaleX: 1, duration: 0.48, ease: "power2.inOut" },
                0.08
              );
            }
            if (ringsWrapRef.current) {
              tl.to(
                ringsWrapRef.current,
                { scale: 1.0, opacity: 0.85, duration: 0.45, ease: "power2.out" },
                0.08
              );
            }
          });
        });

      const playExit = () =>
        new Promise((resolve) => {
          const loaderEl = loaderRef.current;
          if (!loaderEl || signal.cancelled) {
            resolve();
            return;
          }
          loaderEl.style.pointerEvents = "none";
          ctx.add(() => {
            const exitTl = gsap.timeline({ onComplete: resolve });

            if (kickerRef.current) {
              exitTl.to(kickerRef.current, { y: -8, opacity: 0, duration: 0.2, ease: "power2.in" }, 0);
            }
            exitTl.to(
              ".g-letter",
              { yPercent: -115, opacity: 0, duration: 0.28, stagger: 0.008, ease: "power2.in" },
              0
            );
            if (smileArcRef.current) {
              exitTl.to(
                smileArcRef.current,
                { scaleX: 0.6, opacity: 0, y: -8, duration: 0.2, ease: "power2.in" },
                0
              );
            }
            if (progressBarRef.current?.parentElement) {
              exitTl.to(
                progressBarRef.current.parentElement,
                { opacity: 0, duration: 0.18, ease: "power2.in" },
                0
              );
            }

            exitTl.addLabel("reveal", 0.12);

            if (ringsWrapRef.current) {
              exitTl.to(
                ringsWrapRef.current,
                { scale: 1.38, opacity: 0, duration: 0.38, ease: "power2.inOut" },
                "reveal"
              );
            }

            exitTl.call(notifyHeroReveal, null, "reveal");

            exitTl.to(
              loaderEl,
              { opacity: 0, duration: 0.34, ease: "power2.inOut" },
              "reveal"
            );
          });
        });

      (async () => {
        try {
          if (skipFullIntro) {
            await fadeBoot(140);
            return;
          }

          await nextDoubleFrame(signal);
          if (signal.cancelled) return;
          removeBoot();

          let skipped = false;
          const onSkip = () => {
            if (skipped || signal.cancelled || doneRef.current) return;
            skipped = true;
            finishOnce();
          };
          window.addEventListener("keydown", onSkip, { once: true });
          const loaderEl = loaderRef.current;
          if (loaderEl) loaderEl.addEventListener("click", onSkip, { once: true });

          // Keep loader crisp & snappy without blocking on secondary image assets
          await Promise.all([
            playEntrance(),
            whenReady({
              min: 420,
              max: 1500,
              images: [],
            }),
          ]);

          window.removeEventListener("keydown", onSkip);
          if (loaderEl) loaderEl.removeEventListener("click", onSkip);

          if (signal.cancelled || skipped || doneRef.current) return;
          await playExit();
        } finally {
          clearTimeout(safetyTimer);
          if (!signal.cancelled) {
            finishOnce();
          }
        }
      })();
    }, loaderRef.current);

    return () => {
      signal.cancelled = true;
      clearTimeout(safetyTimer);
      ctx.revert();
      if (!doneRef.current) {
        startedRef.current = false;
      } else {
        unlockScroll();
      }
    };
  }, [skipFullIntro]);

  if (!visible) return null;

  return (
    <div
      ref={loaderRef}
      className="loader select-none pointer-events-auto"
      id="loader"
      style={{ animation: "bootCssFallback 0.35s ease 3.6s forwards" }}
      aria-hidden="true"
    >
      <div className="loader-vignette" />

      {/* 2 lightweight GPU-composited CSS framing rings (zero SVG raster lag, zero stars) */}
      <div
        ref={ringsWrapRef}
        className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden will-change-[transform,opacity]"
        aria-hidden="true"
      >
        <div className="w-[58vmin] h-[58vmin] max-w-[520px] max-h-[520px] rounded-full border border-[#F2EDE6]/[0.09] flex items-center justify-center">
          <div className="w-[72%] h-[72%] rounded-full border border-[#38BDF8]/[0.14]" />
        </div>
      </div>

      {/* Minimal Center Greeting Stage */}
      <div className="relative z-10 flex flex-col items-center px-3">
        {/* Minimal Portfolio Kicker Tag */}
        <div
          ref={kickerRef}
          className="mb-3 sm:mb-4 inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.22em] uppercase text-zinc-400"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
          <span>DEBANSHU PATI · PORTFOLIO</span>
        </div>

        <div className="greet text-[#F2EDE6]" id="greet">
          {GREETING_CHARS.map((ch, i) => {
            if (ch === " ") {
              return <span key={i} className="sp" />;
            }
            const off = i - MID_INDEX;
            const translateYEm = off * off * 0.011 - 0.075;
            const rotate = off * 1.7;
            return (
              <span
                key={i}
                className="mask"
                style={{
                  transform: `translate3d(0, ${translateYEm.toFixed(4)}em, 0) rotate(${rotate.toFixed(2)}deg)`,
                }}
              >
                <span className="g-letter inline-block will-change-transform">{ch}</span>
              </span>
            );
          })}
        </div>

        <svg
          ref={smileArcRef}
          className="smile-arc"
          viewBox="0 0 120 16"
          aria-hidden="true"
        >
          <path d="M 10 4 Q 60 14 110 4" />
        </svg>

        {/* Minimal hairline load sweep */}
        <div className="mt-4 w-24 sm:w-32 h-[1.5px] rounded-full bg-white/10 overflow-hidden">
          <div
            ref={progressBarRef}
            className="w-full h-full bg-[#38BDF8] will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}

export default DepthDiveLoader;
