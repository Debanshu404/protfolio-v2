import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, PhoneCall } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TypewriterText } from "@/components/shared/TypewriterText";
import { getPrefersReducedMotion } from "@/config/parallax";
import { getCloudSprites } from "@/lib/cloudSprites";
import { useLoaderDone } from "@/context/LoaderContext";
import { isLiteMode } from "@/lib/liteMode";

gsap.registerPlugin(ScrollTrigger);

// Hand-cut jitter letters component (Anton / --display) - UNCHANGED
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

export function Hero({ introFinished }) {
  const ctxLoaderDone = useLoaderDone();
  const loaderDone = introFinished !== undefined ? introFinished : ctxLoaderDone;
  const [lite, setLite] = useState(() => isLiteMode());
  const heroRef = useRef(null);
  const skyBgRef = useRef(null);
  const farRef = useRef(null);
  const midRef = useRef(null);
  const nearRef = useRef(null);
  const scrollExitRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const onLite = () => setLite(true);
    window.addEventListener("lite", onLite);
    return () => window.removeEventListener("lite", onLite);
  }, []);

  useEffect(() => {
    const heroEl = heroRef.current;
    const scrollExitEl = scrollExitRef.current;
    const contentEl = contentRef.current;
    const farLayer = farRef.current;
    const midLayer = midRef.current;
    const nearLayer = nearRef.current;

    if (!heroEl || !scrollExitEl || !contentEl || !farLayer || !midLayer || !nearLayer) return;

    const reduce = getPrefersReducedMotion();

    if (!loaderDone) {
      if (!reduce && !lite) {
        gsap.set(contentEl, { opacity: 0 });
        gsap.set([farLayer, midLayer, nearLayer], { opacity: 0 });
      } else {
        gsap.set(contentEl, { opacity: 1, y: 0, scale: 1 });
        gsap.set([farLayer, midLayer, nearLayer], { opacity: lite ? 0 : 1 });
      }
      return;
    }

    // Lite Mode: static dusk sky gradient with zero moving clouds & 30% shorter fade+20px dive
    if (lite) {
      farLayer.innerHTML = "";
      midLayer.innerHTML = "";
      nearLayer.innerHTML = "";

      const ctx = gsap.context(() => {
        gsap.fromTo(
          contentEl,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity" }
        );
        if (!reduce) {
          gsap.fromTo(
            scrollExitEl,
            { opacity: 1, y: 0 },
            {
              opacity: 0,
              y: -20,
              ease: "none",
              scrollTrigger: {
                id: "hero",
                trigger: heroEl,
                start: "top top",
                end: () => `+=${Math.round(window.innerHeight * 0.7)}`,
                scrub: true,
                pin: true,
                pinSpacing: false,
                invalidateOnRefresh: true,
                refreshPriority: 10,
              },
            }
          );
        }
      }, heroEl);
      return () => ctx.revert();
    }

    const sprites = getCloudSprites();
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    // Reset cloud layer innerHTML before filling
    farLayer.innerHTML = "";
    midLayer.innerHTML = "";
    nearLayer.innerHTML = "";

    function fillLayer(layerEl, count, { wVw = [26, 40], top = [8, 70], alpha = 0.4 }) {
      if (!layerEl) return [];
      const out = [];
      for (let i = 0; i < count; i++) {
        const d = document.createElement("div");
        d.className = "cloud";
        const w = gsap.utils.random(wVw[0], wVw[1]);
        const l = count > 1 ? (i / (count - 1)) * 100 - w / 2 + gsap.utils.random(-6, 6) : 50 - w / 2;
        const t = gsap.utils.random(top[0], top[1]);
        d.style.cssText = `width:${w}vw;aspect-ratio:5/2;left:${l}%;top:${t}%;background-image:url(${
          sprites[i % sprites.length]
        });opacity:${alpha};`;
        layerEl.appendChild(d);
        out.push({ d, cx: (l + w / 2) / 100 - 0.5 });
      }
      return out;
    }

    const n = mobile ? 0.6 : 1;
    // Elegant framing: upper subtle wisps, lateral mid clouds, and soft lower horizon clouds
    const far = fillLayer(farLayer, Math.round(5 * n), { wVw: [20, 32], top: [10, 38], alpha: 0.30 });
    const mid = fillLayer(midLayer, Math.round(5 * n), { wVw: [28, 44], top: [30, 64], alpha: 0.40 });
    const near = fillLayer(nearLayer, Math.round(4 * n), { wVw: [42, 64], top: [62, 85], alpha: 0.52 });

    const ctx = gsap.context(() => {
      // Hero entrance starts only after loaderDone
      if (!reduce) {
        gsap.fromTo(
          [farLayer, midLayer, nearLayer],
          { opacity: 0 },
          { opacity: 1, duration: 0.7, stagger: 0.08, ease: "power2.out" }
        );
        gsap.fromTo(
          contentEl,
          { opacity: 0, y: 18, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power2.out" }
        );

        const driftTweens = [];
        [...far, ...mid, ...near].forEach((c, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          const dist = gsap.utils.random(110, 220);
          const dur = gsap.utils.random(7.5, 12.5);

          // 1. Horizontal drift across the sky
          driftTweens.push(
            gsap.to(c.d, {
              x: dir * dist,
              duration: dur,
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
            })
          );

          // 2. Gentle vertical breathing / floating wave
          driftTweens.push(
            gsap.to(c.d, {
              y: gsap.utils.random(-16, 16),
              duration: gsap.utils.random(4.5, 7.5),
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
            })
          );
        });

        // Seamless zoom-in transition: 1 viewport height, pinSpacing: false
        // As you scroll, the camera flies into the clouds, clouds part outward,
        // and the next section (#showcase) appears seamlessly right into view!
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "hero",
            trigger: heroEl,
            start: "top top",
            end: () => `+=${window.innerHeight}`,
            scrub: 0.5,
            pin: true,
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 10,
            onLeave: () => {
              driftTweens.forEach((t) => t.pause());
            },
            onEnterBack: () => {
              if (!document.hidden) driftTweens.forEach((t) => t.play());
            },
          },
        });

        const handleVis = () => {
          if (document.hidden) {
            driftTweens.forEach((t) => t.pause());
          } else if (tl.scrollTrigger?.isActive) {
            driftTweens.forEach((t) => t.play());
          }
        };
        document.addEventListener("visibilitychange", handleVis);

        // 1. Camera flies forward into the clouds
        tl.to(farLayer, { scale: 1.6, y: 40, duration: 1 }, 0)
          .to(midLayer, { scale: 2.4, y: 80, duration: 1 }, 0)
          .to(nearLayer, { scale: 4.0, y: 160, duration: 1 }, 0)
          .to(skyBgRef.current, { opacity: 0, duration: 0.65 }, 0.35)
          // 2. Hero exit animates outer wrapper separately from entrance wrapper
          .fromTo(
            scrollExitEl,
            { scale: 1, y: 0, opacity: 1 },
            { scale: 1.12, y: -45, opacity: 0, duration: 0.35 },
            0
          );

        // 3. Clouds part outward and fade out smoothly as camera zooms past
        [...far, ...mid, ...near].forEach((c) => {
          tl.to(c.d, { xPercent: c.cx * 220, opacity: 0, duration: 1 }, 0);
        });

        return () => document.removeEventListener("visibilitychange", handleVis);
      } else {
        gsap.set(contentEl, { opacity: 1, y: 0, scale: 1 });
        gsap.set([farLayer, midLayer, nearLayer], { opacity: 1 });
      }
    }, heroEl);

    return () => {
      ctx.revert();
      if (farRef.current) farRef.current.innerHTML = "";
      if (midRef.current) midRef.current.innerHTML = "";
      if (nearRef.current) nearRef.current.innerHTML = "";
    };
  }, [loaderDone, lite]);

  const scrollToSection = (id) => {
    const elem = document.getElementById(id);
    if (!elem) return;

    const lenis = window.lenis || window.__lenis;
    if (lenis) {
      const st = window.ScrollTrigger?.getById(id);
      if (st) {
        lenis.scrollTo(st.start, { duration: 1.0 });
      } else {
        lenis.scrollTo(elem, { offset: -20, duration: 1.0 });
      }
    } else {
      elem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      ref={heroRef}
      id="hero"
      className="relative h-screen w-full overflow-hidden select-none"
      aria-label="Introduction Hero"
    >
      {/* 0. Feathered Atmospheric Sky Backdrop (dissolves cleanly into .bg on scroll) */}
      <div ref={skyBgRef} className="hero-sky-bg" aria-hidden="true" />

      {/* 1. Far Cloud Sky Layer */}
      <div className="sky-layer" id="far" ref={farRef} />

      {/* 2. Mid Cloud Sky Layer */}
      <div className="sky-layer" id="mid" ref={midRef} />

      {/* 3. Hero Content: All existing text, tokens, and interactions preserved */}
      <div
        className="hero-in max-w-5xl mx-auto flex flex-col items-center justify-center text-center will-change-[opacity,transform]"
        id="heroIn"
        ref={scrollExitRef}
      >
        <div
          ref={contentRef}
          className="w-full flex flex-col items-center justify-center will-change-[opacity,transform]"
        >
        {/* Status Capsule Pill */}
        <div className="mb-4 sm:mb-6 flex justify-center w-full px-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 py-1 sm:px-4 sm:py-1.5 shadow-sm max-w-full">
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7CE38B]" />
            </span>
            <span className="font-sans text-[11px] sm:text-xs font-medium text-[#F4F2FF] truncate">
              Open to Full-Time Roles · Remote / On-site
            </span>
            <span className="text-white/30 hidden xs:inline">•</span>
            <span className="font-mono text-[10px] sm:text-[11px] text-[#38BDF8] font-semibold hidden xs:inline flex-shrink-0">
              Odisha, India
            </span>
          </div>
        </div>

        {/* The Clean Minimalist Display Name / Greeting Headline */}
        <h1
          className="display text-[clamp(44px,9.5vw,160px)] font-normal text-white tracking-tight leading-[0.92] uppercase"
          style={{ textShadow: "0 2px 30px rgba(20,22,29,0.7)" }}
        >
          <Letters text="HI, I'M DEBANSHU." />
        </h1>

        {/* Dynamic Typewriter Role */}
        <div className="mt-3 sm:mt-4 flex items-center justify-center font-mono text-sm sm:text-base text-[#38BDF8]">
          <TypewriterText
            words={[
              "React & Node.js Developer",
              "90+ PageSpeed on Client Sites",
              "Socket.io Real-Time Apps",
              "2 Completed Internships",
              "MongoDB & REST APIs",
            ]}
            period={2400}
            className="font-medium"
          />
        </div>

        {/* Minimal High-Contrast Primary Action Button */}
        <div className="mt-6 sm:mt-8 flex items-center justify-center px-2">
          <button
            onClick={() => scrollToSection("contact")}
            className="group inline-flex items-center justify-center gap-2.5 px-7 py-3 sm:px-8 sm:py-3.5 rounded-full bg-white hover:bg-zinc-100 text-zinc-950 font-mono text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-xl active:scale-95 cursor-pointer"
            aria-label="Get in Touch"
          >
            <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-900 group-hover:scale-110 transition-transform flex-shrink-0" />
            <span>Get in Touch</span>
          </button>
        </div>

        {/* Subtle Scroll Cue */}
        <div
          onClick={() => scrollToSection("showcase")}
          className="mt-8 sm:mt-10 flex flex-col items-center gap-1 text-zinc-500 font-mono text-[10px] sm:text-[11px] tracking-widest uppercase cursor-pointer hover:text-zinc-300 transition-colors"
        >
          <span>Scroll to explore</span>
          <ArrowDown className={`w-3.5 h-3.5 text-[#38BDF8] mt-0.5 ${loaderDone ? "animate-bounce" : ""}`} />
        </div>
        </div>
      </div>

      {/* 4. Near Cloud Sky Layer */}
      <div className="sky-layer" id="near" ref={nearRef} />
    </header>
  );
}

export default Hero;
