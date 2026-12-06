import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getPrefersReducedMotion } from "@/config/parallax";
import { useLoaderDone } from "@/context/LoaderContext";
import { isLiteMode } from "@/lib/liteMode";

gsap.registerPlugin(ScrollTrigger);

// Words component for word-by-word reveal
function Words({ text, className = "" }) {
  const words = text.trim().split(/\s+/);
  return (
    <span className={className}>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="inline-block">{word}</span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </span>
  );
}

// Hand-cut jitter letters component
function Letters({ text, className = "" }) {
  const lines = text.split("\n");
  return (
    <span className={className}>
      {lines.map((line, li) => {
        const words = line.trim().split(/\s+/);
        return (
          <React.Fragment key={li}>
            {words.map((word, wi) => (
              <React.Fragment key={wi}>
                <span className="w inline-block whitespace-nowrap">
                  {word.split("").map((ch, ci) => {
                    const seed = (ch.charCodeAt(0) * 19 + wi * 31 + ci * 17) % 100;
                    const rot = ((seed % 9) - 4).toFixed(1);
                    const yShift = (((seed * 7) % 9) - 4).toFixed(1);
                    const scale = (0.94 + ((seed * 3) % 13) * 0.01).toFixed(2);
                    return (
                      <span
                        key={ci}
                        className="l inline-block"
                        style={{
                          transform: `translateY(${yShift}%) rotate(${rot}deg) scale(${scale})`,
                        }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
                {wi < words.length - 1 ? " " : null}
              </React.Fragment>
            ))}
            {li < lines.length - 1 ? <br /> : null}
          </React.Fragment>
        );
      })}
    </span>
  );
}

export function Experience() {
  const loaderDone = useLoaderDone();
  const [lite, setLite] = useState(() => isLiteMode());
  const stageRef = useRef(null);

  useEffect(() => {
    const onLite = () => setLite(true);
    window.addEventListener("lite", onLite);
    return () => window.removeEventListener("lite", onLite);
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!loaderDone || !stageEl) return;

    const reduce = getPrefersReducedMotion();
    if (reduce) return;

    const isMobile = window.innerWidth < 768;
    const perSceneMultiplier = (isMobile ? 0.72 : 1.05) * (lite ? 0.7 : 1);

    const ctx = gsap.context(() => {
      const scenes = Array.from(stageEl.querySelectorAll(".scene"));
      const totalScrollDistance = scenes.length * window.innerHeight * perSceneMultiplier;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "experience",
          trigger: stageEl,
          start: "top top",
          end: () => `+=${totalScrollDistance}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onLeave: () => {
            gsap.set(stageEl, { pointerEvents: "none" });
          },
          onEnterBack: () => {
            gsap.set(stageEl, { pointerEvents: "auto" });
          },
        },
      });

      scenes.forEach((sc, i) => {
        const t = i;
        const bg = sc.querySelector(".scene-bg");
        if (bg && sc.dataset.bg) {
          bg.style.background = sc.dataset.bg;
        }
        const inner = sc.querySelector(".in");

        // Visibility + feathered background crossfade (Scene 0 stays transparent over .bg)
        if (i === 0) {
          gsap.set(sc, { autoAlpha: 1 });
          if (bg) gsap.set(bg, { opacity: 0 });
        } else {
          tl.fromTo(sc, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, t - 0.1)
            .fromTo(bg, { opacity: 0 }, { opacity: 0.88, duration: 0.16 }, t - 0.1);
        }

        if (i < scenes.length - 1) {
          tl.to(sc, { autoAlpha: 0, duration: 0.001 }, t + 1)
            .to(bg, { opacity: 0, duration: 0.16 }, t + 0.86);
        } else if (bg) {
          // Dissolve the final scene wash cleanly back into .bg before unpinning into Showcase
          tl.to(bg, { opacity: 0, duration: 0.34 }, t + 0.58);
        }

        if (i > 0) {
          tl.fromTo(inner, { opacity: 0 }, { opacity: 1, duration: 0.08 }, t + 0.02);
        }

        const type = sc.dataset.type;
        const cap = sc.querySelector("[data-cap]");
        const last = i === scenes.length - 1;

        if (type === "stat") {
          const ws = sc.querySelectorAll(".stmt span");
          const wavePath = sc.querySelector(".wave path");
          if (i === 0) {
            // Scene 0 is the opening view of Experience: visible by default so it never looks blank
            gsap.set(ws, { opacity: 1, yPercent: 0 });
            if (wavePath) gsap.set(wavePath, { strokeDashoffset: 0, opacity: 0.85 });
            if (cap) gsap.set(cap, { opacity: 1, y: 0 });

            // Subtle crisp wave reveal on scrub (avoids 1px strokeDashoffset cap dot artifact)
            if (wavePath) {
              tl.fromTo(
                wavePath,
                { scaleX: 0.35, opacity: 0.45, transformOrigin: "center center" },
                { scaleX: 1, opacity: 1, duration: 0.25 },
                t + 0.05
              );
            }
            tl.to(inner, { opacity: 0, y: -30, duration: 0.15 }, t + 0.85);
          } else {
            tl.fromTo(
              ws,
              { opacity: 0, yPercent: 40 },
              { opacity: 1, yPercent: 0, stagger: 0.05, duration: 0.1 },
              t + 0.02
            )
              .fromTo(
                wavePath,
                { strokeDashoffset: 1 },
                { strokeDashoffset: 0, duration: 0.2 },
                t + 0.25
              )
              .fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.12 }, t + 0.4)
              .to(inner, { opacity: 0, y: -30, duration: 0.15 }, t + 0.85);
          }
        }

        if (type === "exp") {
          const letters = sc.querySelectorAll(".l");
          const stats = sc.querySelectorAll("[data-stats] > div");

          tl.fromTo(sc.querySelector(".lab"), { opacity: 0 }, { opacity: 1, duration: 0.08 }, t)
            .fromTo(
              letters,
              { yPercent: 70, opacity: 0 },
              { yPercent: 0, opacity: 1, stagger: 0.012, duration: 0.08 },
              t + 0.02
            )
            .fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.12 }, t + 0.25);

          if (stats.length) {
            tl.fromTo(
              stats,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, stagger: 0.07, duration: 0.12 },
              t + 0.38
            );
          }

          if (!last) {
            tl.to(inner, { opacity: 0, scale: 1.08, duration: 0.15 }, t + 0.85);
          }
        }

        if (type === "statement") {
          const ws = sc.querySelectorAll(".stmt span");
          const step = 0.36 / Math.max(1, ws.length);
          tl.fromTo(ws, { opacity: 0.12 }, { opacity: 1, stagger: step, duration: step * 2 }, t + 0.04)
            .fromTo(cap, { opacity: 0.2, y: 10 }, { opacity: 1, y: 0, duration: 0.14 }, t + 0.42);

          const pills = sc.querySelector("[data-pills]");
          if (pills) {
            tl.fromTo(pills, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.14 }, t + 0.55);
          }

          if (!last) {
            tl.to(inner, { opacity: 0, y: -30, duration: 0.15 }, t + 0.85);
          }
        }

        if (type === "word") {
          const big = sc.querySelector(".bigword");
          tl.fromTo(
            big,
            { scale: 0.88, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.2, ease: "power2.out" },
            t - 0.05
          )
            .fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.14 }, t + 0.25);

          const wave = sc.querySelector(".horizon-wave");
          if (wave) {
            tl.to(wave, { x: "-18%", duration: 0.75, ease: "none" }, t + 0.15)
              .to(wave, { opacity: 0, duration: 0.25 }, t + 0.65);
          }
        }
      });
    }, stageEl);

    return () => ctx.revert();
  }, [loaderDone, lite]);

  const prefersReduced = getPrefersReducedMotion();

  return (
    <section
      ref={stageRef}
      id="experience"
      className={`stage select-none text-[#F4F4F5] relative overflow-hidden isolate contain-paint ${
        prefersReduced ? "is-static" : ""
      }`}
      aria-label="Internships & Working Products Story Stage"
      style={{ isolation: "isolate", contain: "paint" }}
    >
      {/* Target anchor for nav links pointing to #about */}
      <div id="about" className="absolute top-0 left-0 w-0 h-0 pointer-events-none opacity-0" aria-hidden="true" />

      {/* SCENE 1: EXPERIENCE OPENER & 2 INTERNSHIPS (transparent over continuous .bg) */}
      <div className="scene" data-type="stat" data-bg="transparent">
        <div className="scene-bg" />
        <div className="in center px-4">
          {/* Recruiter Section Heading Indicator */}
          <div className="mb-4 sm:mb-6 flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 font-mono text-[10px] sm:text-xs text-[#38BDF8] tracking-[0.2em] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              <span>03 // WORK EXPERIENCE</span>
            </div>
            <span className="font-mono text-[10px] sm:text-xs text-zinc-400 tracking-widest uppercase">
              Timeline &amp; Production Impact
            </span>
          </div>
          <h2
            className="stmt"
            style={{
              fontSize: "clamp(34px, 8.2vw, 136px)",
              maxWidth: "none",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
            data-words
          >
            <Words text="2 Internships." />
          </h2>
          <svg
            className="wave w-64 sm:w-80 h-3.5 my-3"
            viewBox="0 0 400 14"
            preserveAspectRatio="none"
          >
            <path
              d="M2 8 C 30 0, 50 14, 80 7 S 130 0, 160 7 S 210 14, 240 7 S 290 0, 320 7 S 370 14, 398 6"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
            />
          </svg>
          <p
            className="display text-[#38BDF8]"
            data-cap
            style={{
              fontSize: "clamp(18px, 2.6vw, 36px)",
              marginTop: "1.2vh",
            }}
          >
            2 Internships. Real releases.
          </p>
        </div>
      </div>

      {/* SCENE 2: MindBrain Innovations */}
      <div className="scene" data-type="exp" data-bg="var(--navy-ink, #181820)">
        <div className="scene-bg" />
        <div className="in center text-center">
          <span className="lab font-mono text-xs tracking-[0.14em] uppercase text-[#38BDF8] mb-2 block">
            Jun – Jul 2026 · Remote
          </span>
          <h2
            className="display text-[clamp(44px,8.5vw,150px)] leading-[0.92] text-white"
            data-jitter
          >
            <Letters text={"MindBrain\nInnovations"} />
          </h2>
          <p
            className="stmt text-[clamp(20px,2.8vw,42px)] text-zinc-300 mt-3 font-serif font-normal"
            data-cap
          >
            Fullstack Developer Intern
          </p>
          <div data-stats className="flex justify-center gap-8 sm:gap-14 mt-6 flex-wrap">
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">2</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                projects shipped
              </div>
            </div>
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">8+</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                API endpoints
              </div>
            </div>
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">2</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                sign-in methods
              </div>
            </div>
          </div>
          <p className="font-mono text-xs text-zinc-400 mt-6 tracking-wide text-center">
            React · Redux Toolkit · Node · Express · MongoDB
          </p>
        </div>
      </div>

      {/* SCENE 3: Torq Designs */}
      <div className="scene" data-type="exp" data-bg="var(--navy-blue, #323949)">
        <div className="scene-bg" />
        <div className="in center text-center">
          <span className="lab font-mono text-xs tracking-[0.14em] uppercase text-[#38BDF8] mb-2 block">
            Jun – Aug 2025 · Remote
          </span>
          <h2
            className="display text-[clamp(44px,8.5vw,150px)] leading-[0.92] text-white"
            data-jitter
          >
            <Letters text={"Torq\nDesigns"} />
          </h2>
          <p
            className="stmt text-[clamp(20px,2.8vw,42px)] text-zinc-300 mt-3 font-serif font-normal"
            data-cap
          >
            Web Developer Intern
          </p>
          <div data-stats className="flex justify-center gap-8 sm:gap-14 mt-6 flex-wrap">
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">8/10</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                client pages shipped
              </div>
            </div>
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">15+</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                reusable components
              </div>
            </div>
            <div>
              <b className="display text-[clamp(34px,5vw,80px)] text-white block">90+</b>
              <div className="lab font-mono text-[11px] sm:text-xs text-[#38BDF8] uppercase tracking-wider">
                PageSpeed score
              </div>
            </div>
          </div>
          <p className="font-mono text-xs text-zinc-400 mt-6 tracking-wide text-center">
            React · Git · Agile
          </p>
        </div>
      </div>

      {/* SCENE 4: I TURN IDEAS INTO WORKING PRODUCTS (UPI Sathi) */}
      <div className="scene" data-type="statement" data-bg="var(--navy-deep, #212129)">
        <div className="scene-bg" />
        <div className="in center text-center">
          <span className="lab font-mono text-xs tracking-[0.14em] uppercase text-[#38BDF8] mb-2 block">
            Production Shipping
          </span>
          <h3 className="stmt font-serif font-normal text-white text-[clamp(28px,5vw,68px)] leading-[1.08] text-center" data-words>
            <Words text="I turn ideas into working products." />
          </h3>
          <p
            className="sans text-zinc-300 font-normal leading-relaxed text-sm sm:text-base lg:text-lg text-center mx-auto"
            data-cap
            style={{ marginTop: "2.5vh", maxWidth: "46ch" }}
          >
            UPI Sathi: a real-time cash-to-UPI exchange, live on the web with geolocation matching.
            <span className="block mt-2 text-zinc-400 text-xs sm:text-sm font-mono">
              Eager to build reliable, high-scale payment &amp; web systems using functional programming.
            </span>
          </p>
          <div data-pills className="mt-5 flex justify-center flex-wrap gap-2">
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[#38BDF8]">
              Socket.io
            </span>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-300">
              Google OAuth
            </span>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-300">
              Email OTP
            </span>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[#7CE38B]">
              Live Production
            </span>
          </div>
        </div>
      </div>

      {/* SCENE 5: BASED IN ODISHA (Kept as requested) */}
      <div className="scene" data-type="word" data-bg="var(--navy-teal, #1f3338)">
        <div className="scene-bg" />
        <div className="in center relative">
          <h2
            className="display bigword text-[clamp(38px,9vw,150px)] leading-[0.92] text-white"
            data-jitter
          >
            <Letters text="Based in Odisha." />
          </h2>
          <p
            className="sans text-zinc-300 font-normal leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base"
            data-cap
            style={{ marginTop: "2vh", maxWidth: "38ch" }}
          >
            Available for hire. India.
          </p>

          {/* Interactive Available for Hire Pill + Direct Email Button */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 z-20 pointer-events-auto max-w-full px-2">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border border-white/20 bg-black/60 text-[11px] sm:text-xs font-mono text-zinc-200">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7CE38B]" />
              </span>
              <span>Available for full-time roles</span>
              <span className="text-[#38BDF8]">•</span>
              <span className="text-[#38BDF8] font-semibold">Remote &amp; Relocation</span>
            </div>

            <a
              href="mailto:debanshupati18@gmail.com"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38BDF8] text-zinc-950 font-mono text-xs font-bold hover:bg-[#0284C7] hover:text-white transition-all shadow-md shadow-[#38BDF8]/20 cursor-pointer pointer-events-auto active:scale-95"
              aria-label="Email Debanshu Pati"
            >
              <span>debanshupati18@gmail.com</span>
            </a>
          </div>

          {/* Drifting Horizon Wave Line */}
          <div className="absolute bottom-6 inset-x-0 overflow-hidden pointer-events-none opacity-35">
            <svg
              className="horizon-wave w-[200vw] h-4 stroke-[#38BDF8] fill-none"
              style={{ strokeWidth: 1.5 }}
              viewBox="0 0 1200 16"
              preserveAspectRatio="none"
            >
              <path d="M0 8 Q 150 0, 300 8 T 600 8 T 900 8 T 1200 8 T 1500 8 T 1800 8" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Experience;