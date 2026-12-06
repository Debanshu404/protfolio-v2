import React, { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getPrefersReducedMotion } from "@/config/parallax";
import { isLiteMode } from "@/lib/liteMode";

gsap.registerPlugin(ScrollTrigger);

const SmoothScrollContext = createContext({ lenis: null });

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children, locked = false }) {
  const lenisRef = useRef(null);
  const lockedRef = useRef(locked);

  useEffect(() => {
    lockedRef.current = locked;
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  }, [locked]);

  useEffect(() => {
    if (getPrefersReducedMotion()) {
      return;
    }

    const isTouch =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0);

    if (isTouch) {
      return;
    }

    let lenis = null;
    let cancelled = false;
    let updateTicker = null;
    let handleAnchorClick = null;
    let onLite = null;

    // Defer Lenis construction by one frame so initial React commit & #boot paint never stall on Dimensions layout read
    const rafId = requestAnimationFrame(() => {
      if (cancelled) return;
      const lite = isLiteMode();

      lenis = new Lenis(
        lite
          ? {
              lerp: 0.18,
              orientation: "vertical",
              gestureOrientation: "vertical",
              smoothWheel: true,
              touchMultiplier: 0,
              syncTouch: false,
              autoRaf: false,
            }
          : {
              duration: 0.7,
              easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
              orientation: "vertical",
              gestureOrientation: "vertical",
              smoothWheel: true,
              wheelMultiplier: 1.0,
              touchMultiplier: 0,
              syncTouch: false,
              autoRaf: false,
            }
      );

      onLite = () => {
        if (lenis?.options) lenis.options.lerp = 0.18;
      };
      window.addEventListener("lite", onLite);

      lenisRef.current = lenis;
      window.__lenis = lenis;
      window.lenis = lenis;

      if (lockedRef.current || document.documentElement.classList.contains("is-loading")) {
        lenis.stop();
      }

      lenis.on("scroll", ScrollTrigger.update);

      updateTicker = (time) => {
        if (document.hidden) return;
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(updateTicker);
      gsap.ticker.lagSmoothing(0);

      handleAnchorClick = (e) => {
        const anchor = e.target.closest('a[href^="#"]');
        if (!anchor) return;
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target);
      };

      document.addEventListener("click", handleAnchorClick);
      window.dispatchEvent(new CustomEvent("lenisReady", { detail: lenis }));
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (onLite) window.removeEventListener("lite", onLite);
      if (handleAnchorClick) document.removeEventListener("click", handleAnchorClick);
      if (updateTicker) gsap.ticker.remove(updateTicker);
      if (lenis) {
        lenis.destroy();
      }
      lenisRef.current = null;
      window.__lenis = null;
      window.lenis = null;
    };
  }, []);

  // Static context value: ZERO subtree re-render on mount!
  return (
    <SmoothScrollContext.Provider value={{ lenis: lenisRef.current }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export default SmoothScrollProvider;
