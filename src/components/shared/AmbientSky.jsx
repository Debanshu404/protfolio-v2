import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getCloudSprites } from "@/lib/cloudSprites";
import { useLoaderDone } from "@/context/LoaderContext";

/**
 * Site-Wide Ambient Clouds (#sky)
 * 3 faint strips on desktop (2 on mobile), opacity <= 0.07, behind all content.
 * Slow horizontal drift (paused when hidden) + 3 parallax rates synchronized via low-priority refresh.
 */
export function AmbientSky() {
  const loaderDone = useLoaderDone();
  const [lite, setLite] = React.useState(() => document.documentElement?.dataset?.lite === "1");
  const skyRef = useRef(null);

  useEffect(() => {
    const onLite = () => setLite(true);
    window.addEventListener("lite", onLite);
    return () => window.removeEventListener("lite", onLite);
  }, []);

  useEffect(() => {
    const skyEl = skyRef.current;
    if (!loaderDone || !skyEl) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLite = lite || document.documentElement.dataset.lite === "1";

    if (isLite) {
      skyEl.innerHTML = "";
      skyEl.style.opacity = "0";
      return;
    }

    const sprites = getCloudSprites();
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    skyEl.innerHTML = "";

    const stripConfigs = [
      { top: 12, w: 52, s: 0.05 },
      { top: 46, w: 62, s: 0.11 },
      { top: 78, w: 48, s: 0.18 },
    ].slice(0, mobile ? 2 : 3);

    const strips = stripConfigs.map((cfg, i) => {
      const d = document.createElement("div");
      d.className = "cloud";
      d.style.cssText = `width:${cfg.w}vw;aspect-ratio:5/2;left:${
        i % 2 ? 52 : -8
      }%;top:${cfg.top}%;background-image:url(${sprites[i % sprites.length]});opacity:0.07;`;
      skyEl.appendChild(d);
      return { d, s: cfg.s };
    });

    const driftTweens = [];

    const ctx = gsap.context(() => {
      if (!reduce && !isLite) {
        const heroTarget = document.getElementById("hero");
        if (heroTarget) {
          gsap.to(skyEl, {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              id: "skyFadeIn",
              trigger: heroTarget,
              start: "bottom 90%",
              end: "bottom 20%",
              scrub: true,
            },
          });
        }

        strips.forEach((a, i) => {
          driftTweens.push(
            gsap.to(a.d, {
              x: (i % 2 ? -1 : 1) * 56,
              duration: 42 + i * 10,
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
            })
          );

          const setY = gsap.quickSetter(a.d, "y", "px");
          ScrollTrigger.create({
            id: i === 0 ? "ambientParallax" : undefined,
            trigger: document.documentElement,
            start: "top top",
            end: "max",
            refreshPriority: -1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setY(-window.innerHeight * a.s * 4 * self.progress);
            },
          });
        });
      } else {
        skyEl.style.opacity = isLite ? "0" : "1";
      }
    }, skyEl);

    const handleVis = () => {
      if (document.hidden) {
        driftTweens.forEach((t) => t.pause());
      } else {
        driftTweens.forEach((t) => t.play());
      }
    };
    document.addEventListener("visibilitychange", handleVis);

    return () => {
      document.removeEventListener("visibilitychange", handleVis);
      ctx.revert();
      if (skyEl) skyEl.innerHTML = "";
    };
  }, [loaderDone, lite]);

  return <div ref={skyRef} id="sky" aria-hidden="true" />;
}

export default AmbientSky;
