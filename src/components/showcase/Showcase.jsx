import React, { useRef, useEffect, useState, Suspense, lazy } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollRevealHeadline } from "./ScrollRevealHeadline";
import { GiantWorkWord } from "./GiantWorkWord";
import { ShowcaseCursor } from "./ShowcaseCursor";
import { MobileProjectCarousel } from "./MobileProjectCarousel";
import { useLoaderDone } from "@/context/LoaderContext";
import { isExplicitLite } from "@/lib/liteMode";
import "./showcase.css";

gsap.registerPlugin(ScrollTrigger);

// Lazy-load the heavy 3D Three.js Curved Carousel to avoid blocking initial landing page load
const CurvedCarousel = lazy(() =>
  import("./CurvedCarousel").then((m) => ({ default: m.CurvedCarousel }))
);

/* =========================================================================
   SHOWCASE MASTER ORCHESTRATOR
   Integrates:
   1. Scroll-Reveal Headline with Traveling Heat Band Sweep
   2. Giant Pinned Scaling "WORK" Header (Emerges into 3D stage)
   3. Cylindrical 3D Curved Project Carousel with 4 Flagship Projects & View All
   4. Section-Scoped Spring Cursor with "VIEW" Magnetic Ring

   TO REMOVE THIS ENTIRE SECTION:
   1. Delete the folder `src/components/showcase/`
   2. Remove the `<Showcase />` mount line from `src/pages/Home.jsx`
   ========================================================================= */

export function Showcase({ id = "featured-work", className = "" }) {
  const loaderDone = useLoaderDone();
  const [explicitLite] = useState(() => isExplicitLite());
  const showcaseRef = useRef(null);

  useEffect(() => {
    const el = showcaseRef.current;
    if (!loaderDone || !el) return;

    // Preload desktop 3D showcase chunk during idle time
    if (window.innerWidth >= 768 && !explicitLite) {
      const preload = () => import("./CurvedCarousel").catch(() => {});
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(preload, { timeout: 1500 });
      } else {
        setTimeout(preload, 400);
      }
    }
  }, [loaderDone, explicitLite]);

  return (
    <section
      ref={showcaseRef}
      id={id}
      className={`relative w-full bg-transparent text-[#F4F2FF] overflow-x-clip isolate ${className}`}
      aria-label="Interactive Showcase Section"
    >
      {/* Section-Scoped Spring Cursor */}
      {!explicitLite && <ShowcaseCursor containerRef={showcaseRef} />}

      {/* 1. Scroll-Reveal Headline (Heat band character sweep) */}
      <ScrollRevealHeadline />

      {/* 2. Giant "WORK" Monolith (Emerges into project section) */}
      <GiantWorkWord />

      {/* 3A. Mobile Touch Snap Row (<768px or explicit ?lite=1) */}
      <MobileProjectCarousel forceVisible={explicitLite} />

      {/* 3B. Desktop: 3D Cylindrical Curved Carousel (>=768px) */}
      {!explicitLite && (
        <div className="hidden md:block">
          <Suspense fallback={<div className="w-full min-h-screen bg-[#000000]" aria-hidden="true" />}>
            <CurvedCarousel />
          </Suspense>
        </div>
      )}
    </section>
  );
}

export default Showcase;
