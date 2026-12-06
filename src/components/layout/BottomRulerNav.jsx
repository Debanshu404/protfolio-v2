import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp } from "lucide-react";
import { useLoaderDone } from "@/context/LoaderContext";

const CONFIG = {
  frames: 11,
  spriteFacesRight: false,
  runFps: [12, 24],
  moveThreshold: 50,
  stopThreshold: 20,
  stopDelayMs: 80,
  minRunMs: 220,
  hitStopMs: 65,
  skidPx: 2.5,
  leanDeg: 4,
  leanBackDeg: 8,
  chips: {
    count: 4,
    life: [0.25, 0.36],
  },
};

const MILESTONES = [
  { id: "hero", label: "HELLO", targetId: "hero", defaultPct: 0.05 },
  { id: "showcase", label: "SYSTEMS", targetId: "showcase", defaultPct: 0.22 },
  { id: "stack", label: "STACK", targetId: "stack", defaultPct: 0.42 },
  { id: "experience", label: "EXPERIENCE", targetId: "experience", defaultPct: 0.62 },
  { id: "featured-work", label: "WORK", targetId: "featured-work", defaultPct: 0.82 },
  { id: "contact", label: "CONTACT", targetId: "contact", defaultPct: 0.96 },
];

export function BottomRulerNav() {
  const loaderDone = useLoaderDone();

  const rulerWrapRef = useRef(null);
  const dockWrapRef = useRef(null);
  const labelsRowRef = useRef(null);
  const milestoneItemRefs = useRef([]);
  const milestoneBtnRefs = useRef({});
  const rulerRef = useRef(null);
  const runnerRef = useRef(null);
  const tiltRef = useRef(null);
  const flipRef = useRef(null);
  const badgeImgRef = useRef(null);
  const chipsRef = useRef([]);
  const progressFillRef = useRef(null);

  const sectionTopsRef = useRef([]);
  const activeItemRef = useRef("hero");
  const isCollapsedRef = useRef(false);
  const docHeightRef = useRef(1);
  const viewportHeightRef = useRef(800);
  const trackWidthRef = useRef(1000);
  const lastFlipScaleX = useRef(1);
  const cachedScrollYRef = useRef(0);

  const setActiveDom = (nextId) => {
    const prevId = activeItemRef.current;
    if (prevId === nextId) return;
    activeItemRef.current = nextId;
    const prevEl = milestoneBtnRefs.current[prevId];
    const nextEl = milestoneBtnRefs.current[nextId];
    if (prevEl) {
      prevEl.classList.remove("text-white", "font-semibold");
      prevEl.classList.add("text-white/55");
    }
    if (nextEl) {
      nextEl.classList.remove("text-white/55");
      nextEl.classList.add("text-white", "font-semibold");
    }
  };

  const setCollapsedDom = (collapsed) => {
    if (isCollapsedRef.current === collapsed) return;
    isCollapsedRef.current = collapsed;

    const rulerWrap = rulerWrapRef.current;
    if (rulerWrap) {
      rulerWrap.style.opacity = collapsed ? "0" : "1";
      rulerWrap.style.transform = collapsed
        ? "translate3d(0, 24px, 0) scale(0.95)"
        : "translate3d(0, 0, 0) scale(1)";
    }

    const dockWrap = dockWrapRef.current;
    if (dockWrap) {
      dockWrap.style.opacity = collapsed ? "1" : "0";
      dockWrap.style.transform = collapsed
        ? "translate3d(0, 0, 0) scale(1)"
        : "translate3d(0, 24px, 0) scale(0.95)";
      dockWrap.style.pointerEvents = collapsed ? "auto" : "none";
    }
  };

  // 1. Calibrate milestone positions ONLY after loaderDone & ScrollTrigger refresh (zero boot reflow, zero CLS!)
  useEffect(() => {
    if (!loaderDone) return;

    const updatePositions = () => {
      viewportHeightRef.current = window.innerHeight || 800;
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - viewportHeightRef.current
      );
      docHeightRef.current = docHeight;

      if (rulerRef.current) {
        trackWidthRef.current = rulerRef.current.offsetWidth || 1000;
      }

      const scrollTop = window.scrollY || window.pageYOffset || 0;
      cachedScrollYRef.current = scrollTop;

      const updated = MILESTONES.map((m) => {
        const elem = document.getElementById(m.targetId);
        if (elem) {
          const rect = elem.getBoundingClientRect();
          const absoluteTop = rect.top + scrollTop;
          const rawPct = Math.min(Math.max(absoluteTop / docHeight, 0.04), 0.98);
          return { ...m, pct: rawPct, top: absoluteTop };
        }
        return { ...m, pct: m.defaultPct, top: 0 };
      });

      for (let i = 1; i < updated.length; i++) {
        if (updated[i].pct <= updated[i - 1].pct + 0.08) {
          updated[i].pct = Math.min(updated[i - 1].pct + 0.09, 0.98);
        }
      }

      updated.forEach((m, idx) => {
        const el = milestoneItemRefs.current[idx];
        if (el) {
          el.style.left = `${(m.pct * 100).toFixed(2)}%`;
        }
      });

      if (labelsRowRef.current) {
        labelsRowRef.current.style.opacity = "1";
      }

      sectionTopsRef.current = updated.map((u) => ({ id: u.id, top: u.top || 0 }));
    };

    const rafId = requestAnimationFrame(updatePositions);
    window.addEventListener("resize", updatePositions, { passive: true });
    ScrollTrigger.addEventListener("refresh", updatePositions);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updatePositions);
      ScrollTrigger.removeEventListener("refresh", updatePositions);
    };
  }, [loaderDone]);

  // 2. Transform-only runner ticker + zero-setState scroll progress observer
  useEffect(() => {
    if (!loaderDone || !runnerRef.current || !tiltRef.current || !flipRef.current || !badgeImgRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      gsap.set(runnerRef.current, { xPercent: -50, force3D: true });
      const quickToX = gsap.quickTo(runnerRef.current, "x", {
        duration: 0.12,
        ease: "power2.out",
      });

      cachedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
      let lastScrollY = cachedScrollYRef.current;
      let smoothedV = 0;
      let currentTilt = 0;
      let state = "idle";
      let currentFrame = 0;
      let lastRenderedFrame = 0;
      let frameTimeAcc = 0;
      let runStartTime = 0;
      let stopCandidateTime = null;
      let lastDirection = 1;
      let stopTimeline = null;

      const setSpriteFrame = (frameIdx) => {
        if (!badgeImgRef.current || frameIdx === lastRenderedFrame) return;
        lastRenderedFrame = frameIdx;
        const shiftPct = (frameIdx * (100 / CONFIG.frames)).toFixed(4);
        badgeImgRef.current.style.transform = `translate3d(-${shiftPct}%, 0, 0)`;
      };

      const burstChips = (dir) => {
        if (prefersReduced || document.documentElement.dataset.lite === "1") return;
        chipsRef.current.forEach((chip, i) => {
          if (!chip) return;
          gsap.killTweensOf(chip);
          const startX = -6 * dir;
          const deltaX = (2 + i * 1.1) * dir;
          const deltaY = -(1.5 + (i % 2) * 2.0);
          const life = CONFIG.chips.life[0] + i * 0.03;

          gsap.set(chip, { x: startX, y: 0, opacity: 0.9, scale: 1 });
          gsap.to(chip, {
            x: startX + deltaX,
            y: deltaY,
            opacity: 0,
            scale: 0.2,
            duration: life,
            ease: "power2.out",
            onComplete: () => gsap.set(chip, { opacity: 0, scale: 0 }),
          });
        });
      };

      const onScrollUpdate = (e) => {
        const y = typeof e?.scroll === "number" ? e.scroll : window.scrollY || 0;
        cachedScrollYRef.current = y;
        const docH = docHeightRef.current || 1;
        const progress = Math.min(Math.max(y / docH, 0), 1);

        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        setCollapsedDom(progress > 0.89);

        const scrollPos = y + viewportHeightRef.current * 0.42;
        const cached = sectionTopsRef.current;
        for (let i = cached.length - 1; i >= 0; i--) {
          if (cached[i].top <= scrollPos) {
            setActiveDom(cached[i].id);
            break;
          }
        }
      };

      let boundLenis = null;
      const bindLenis = (lenisInstance) => {
        if (!lenisInstance || boundLenis === lenisInstance) return;
        if (boundLenis) boundLenis.off("scroll", onScrollUpdate);
        else window.removeEventListener("scroll", onScrollUpdate);
        boundLenis = lenisInstance;
        boundLenis.on("scroll", onScrollUpdate);
      };

      if (window.__lenis) {
        bindLenis(window.__lenis);
      } else {
        window.addEventListener("scroll", onScrollUpdate, { passive: true });
      }
      const onLenisReady = (e) => bindLenis(e.detail || window.__lenis);
      window.addEventListener("lenisReady", onLenisReady);
      onScrollUpdate();

      const onTickerUpdate = (_, deltaTime) => {
        if (document.hidden) return;
        const scrollY = cachedScrollYRef.current;

        if (state === "idle" && Math.abs(scrollY - lastScrollY) < 0.05 && Math.abs(smoothedV) < 0.5) {
          return;
        }

        const dtSec = Math.min(0.05, Math.max(0.001, (deltaTime || 16.67) / 1000));
        const instV = (scrollY - lastScrollY) / dtSec;
        lastScrollY = scrollY;
        const smoothAlpha = 1 - Math.exp(-dtSec * 14);
        smoothedV += (instV - smoothedV) * smoothAlpha;

        const absV = Math.abs(smoothedV);
        const now = performance.now();

        const docH = docHeightRef.current || 1;
        const progress = Math.min(Math.max(scrollY / docH, 0), 1);
        quickToX(progress * (trackWidthRef.current || 1000));

        if (prefersReduced) {
          return;
        }

        if (absV > CONFIG.moveThreshold) {
          stopCandidateTime = null;
          if (state !== "run") {
            if (stopTimeline) {
              stopTimeline.kill();
              stopTimeline = null;
            }
            state = "run";
            runStartTime = now;
          }

          const dir = smoothedV > 0 ? 1 : -1;
          lastDirection = dir;
          const targetScaleX = dir > 0
            ? (CONFIG.spriteFacesRight ? 1 : -1)
            : (CONFIG.spriteFacesRight ? -1 : 1);

          if (lastFlipScaleX.current !== targetScaleX) {
            lastFlipScaleX.current = targetScaleX;
            gsap.to(flipRef.current, {
              scaleX: targetScaleX,
              duration: 0.12,
              overwrite: "auto",
            });
          }

          const fps = Math.min(
            CONFIG.runFps[1],
            Math.max(CONFIG.runFps[0], CONFIG.runFps[0] + absV / 60)
          );
          frameTimeAcc += dtSec;
          const frameInterval = 1 / fps;
          if (frameTimeAcc >= frameInterval) {
            const steps = Math.floor(frameTimeAcc / frameInterval);
            currentFrame = (currentFrame + steps) % CONFIG.frames;
            frameTimeAcc %= frameInterval;
            setSpriteFrame(currentFrame);
          }

          const targetLean = Math.min(1, Math.max(-1, smoothedV / 600)) * CONFIG.leanDeg;
          currentTilt += (targetLean - currentTilt) * smoothAlpha;
          tiltRef.current.style.transform = `rotate(${currentTilt.toFixed(2)}deg)`;
        } else if (state === "run") {
          if (absV < CONFIG.stopThreshold) {
            if (stopCandidateTime === null) {
              stopCandidateTime = now;
            } else if (now - stopCandidateTime >= CONFIG.stopDelayMs) {
              const runDuration = now - runStartTime;
              if (runDuration >= CONFIG.minRunMs) {
                state = "stop";
                stopCandidateTime = null;
                runStartTime = 0;
                const stopDir = lastDirection;

                if (stopTimeline) stopTimeline.kill();
                const tl = gsap.timeline({
                  onComplete: () => {
                    state = "idle";
                    stopTimeline = null;
                    currentTilt = 0;
                  },
                });
                stopTimeline = tl;

                tl.set(tiltRef.current, { rotate: -CONFIG.leanBackDeg * stopDir }, 0)
                  .to(
                    tiltRef.current,
                    { x: CONFIG.skidPx * stopDir, scaleX: 1.04, scaleY: 0.96, duration: 0.1, ease: "power2.out" },
                    0
                  )
                  .call(() => setSpriteFrame(CONFIG.frames - 1), null, 0)
                  .call(() => burstChips(stopDir), null, 0)
                  .to({}, { duration: CONFIG.hitStopMs / 1000 })
                  .to(tiltRef.current, { x: 0, rotate: 0, scaleX: 1, scaleY: 1, duration: 0.14, ease: "power2.out" })
                  .call(() => {
                    currentFrame = 0;
                    setSpriteFrame(0);
                  });
              } else {
                state = "idle";
                stopCandidateTime = null;
                currentFrame = 0;
                setSpriteFrame(0);
                currentTilt = 0;
                tiltRef.current.style.transform = "rotate(0deg)";
              }
            }
          } else {
            stopCandidateTime = null;
          }
        } else if (state === "idle" && currentFrame !== 0) {
          currentFrame = 0;
          setSpriteFrame(0);
        }
      };

      gsap.ticker.add(onTickerUpdate);

      return () => {
        gsap.ticker.remove(onTickerUpdate);
        if (stopTimeline) stopTimeline.kill();
        window.removeEventListener("lenisReady", onLenisReady);
        if (boundLenis) {
          boundLenis.off("scroll", onScrollUpdate);
        } else {
          window.removeEventListener("scroll", onScrollUpdate);
        }
      };
    });

    return () => ctx.revert();
  }, [loaderDone]);

  const scrollToTarget = (targetId, id) => {
    setActiveDom(id);
    const elem = document.getElementById(targetId);
    if (elem) {
      if (window.__lenis) {
        window.__lenis.scrollTo(elem, { offset: -30, duration: 1.0 });
      } else {
        elem.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRulerClick = (e) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.min(Math.max(clickX / rect.width, 0), 1);
    const targetY = ratio * docHeightRef.current;

    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 0.9 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <>
      <div
        ref={rulerWrapRef}
        className="fixed z-40 select-none pointer-events-none"
        style={{
          bottom: "calc(var(--frame) + 6px)",
          left: "calc(var(--frame) + 12px)",
          right: "calc(var(--frame) + 12px)",
          height: "36px",
          opacity: 1,
          transform: "translate3d(0, 0, 0) scale(1)",
          transition: "transform 0.4s ease-out, opacity 0.4s ease-out",
          willChange: "transform, opacity",
        }}
        role="navigation"
        aria-label="Viewport ruler navigation"
      >
        <div className="w-full max-w-[1440px] mx-auto h-full relative flex flex-col justify-end">
          <div
            ref={labelsRowRef}
            className="absolute inset-x-0 bottom-3 pointer-events-none h-5 transition-opacity duration-200"
            style={{ opacity: 0 }}
          >
            {MILESTONES.map((m, idx) => {
              const isInitiallyActive = m.id === "hero";
              return (
                <div
                  key={m.id}
                  ref={(el) => (milestoneItemRefs.current[idx] = el)}
                  style={{
                    left: `${m.defaultPct * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                  className="absolute bottom-0 flex flex-col items-center pointer-events-auto cursor-pointer group"
                  onClick={() => scrollToTarget(m.targetId, m.id)}
                >
                  <button
                    ref={(el) => {
                      if (el) milestoneBtnRefs.current[m.id] = el;
                    }}
                    type="button"
                    aria-label={`Jump to ${m.label} section`}
                    className={`font-mono tracking-[0.14em] sm:tracking-[0.2em] text-[9px] sm:text-[10.5px] font-medium uppercase transition-colors duration-200 select-none px-1.5 py-0.5 cursor-pointer whitespace-nowrap ${
                      ["SYSTEMS", "STACK", "EXPERIENCE"].includes(m.label)
                        ? "hidden md:inline-block"
                        : "inline-block"
                    } ${isInitiallyActive ? "text-white font-semibold" : "text-white/55 hover:text-white"}`}
                  >
                    {m.label}
                  </button>
                </div>
              );
            })}
          </div>

          <div
            ref={rulerRef}
            onClick={handleRulerClick}
            className="relative w-full h-2.5 cursor-pointer pointer-events-auto group flex items-end overflow-visible"
            title="Click to scrub through page"
          >
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-white/25 group-hover:bg-white/45 transition-colors duration-300" />

            <div
              ref={progressFillRef}
              className="absolute left-0 bottom-0 w-full h-[1.5px] bg-white/80 pointer-events-none will-change-transform"
              style={{ transformOrigin: "left center", transform: "scaleX(0)" }}
            />

            <div
              className="w-full h-1.5 opacity-40 group-hover:opacity-70 transition-opacity duration-300"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 1px, transparent 1px, transparent 10px)",
                backgroundSize: "100% 100%",
              }}
            />

            <div
              ref={runnerRef}
              className="runner absolute bottom-[-2px] left-0 pointer-events-none w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] z-20 select-none will-change-transform"
              style={{ transform: "translate3d(0, 0, 0)" }}
            >
              <div
                ref={tiltRef}
                className="tilt w-full h-full will-change-transform flex items-center justify-center"
              >
                <div
                  ref={flipRef}
                  className="flip w-full h-full will-change-transform flex items-center justify-center"
                >
                  <div
                    className="badge w-full h-full rounded-full overflow-hidden"
                    style={{
                      boxShadow: "0 0 0 1.5px rgba(255,170,210,.9), 0 0 5px rgba(255,150,200,.4)",
                    }}
                  >
                    <img
                      ref={badgeImgRef}
                      src="/mascot/runner-strip.webp"
                      alt=""
                      width="242"
                      height="22"
                      decoding="async"
                      className="h-full max-w-none block will-change-transform"
                      style={{ width: "1100%", transform: "translate3d(0%, 0, 0)" }}
                    />
                  </div>
                </div>
              </div>
              <div className="chips absolute inset-0 pointer-events-none overflow-visible">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    ref={(el) => (chipsRef.current[i] = el)}
                    className="chip absolute rounded-[1px] pointer-events-none"
                    style={{
                      width: `${i % 2 === 0 ? 1.5 : 2}px`,
                      height: `${i % 2 === 0 ? 2 : 1.5}px`,
                      backgroundColor: "#d8c3a4",
                      bottom: "1px",
                      left: "50%",
                      opacity: 0,
                      transform: "scale(0)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={dockWrapRef}
        className="fixed z-50"
        style={{
          bottom: "calc(var(--frame) + 16px)",
          right: "calc(var(--frame) + 16px)",
          opacity: 0,
          transform: "translate3d(0, 24px, 0) scale(0.95)",
          pointerEvents: "none",
          transition: "transform 0.35s ease-out, opacity 0.35s ease-out",
          willChange: "transform, opacity",
        }}
      >
        <button
          onClick={scrollToTop}
          className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/20 bg-[#212129]/95 hover:bg-[#323949] shadow-xl text-xs font-mono text-zinc-200 hover:text-white hover:border-[#38BDF8] transition-colors transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          aria-label="Back to top"
          title="Scroll back to top"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[#38BDF8] group-hover:-translate-y-0.5 transition-transform" />
          <span className="font-semibold tracking-wider uppercase text-[10px]">Top</span>
        </button>
      </div>
    </>
  );
}

export default BottomRulerNav;
