import React, { useEffect, useState, useCallback, useRef, Suspense, lazy } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { startFpsMonitor } from "@/lib/liteMode";
import { Navbar } from "@/components/layout/Navbar";
import { BottomRulerNav } from "@/components/layout/BottomRulerNav";
import { Footer } from "@/components/layout/Footer";
import { Toast } from "@/components/shared/Toast";
import { DepthDiveLoader } from "@/components/shared/DepthDiveLoader";
import { AtmosphereBackground } from "@/components/shared/AtmosphereBackground";
import { AmbientSky } from "@/components/shared/AmbientSky";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import { LoaderContext } from "@/context/LoaderContext";
import { Home } from "@/pages/Home";
import { usePortfolioStore } from "@/store/usePortfolioStore";

// Code-split sub-routes to keep the initial landing bundle lightweight
const WorkTree = lazy(() => import("@/pages/WorkTree").then(m => ({ default: m.WorkTree })));
const NotFound = lazy(() => import("@/pages/NotFound").then(m => ({ default: m.NotFound })));

function RouteScrollManager() {
  const { pathname, hash } = useLocation();
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (!hash) {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  }, [pathname, hash]);

  return null;
}

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  const initTheme = usePortfolioStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  // Dispatch loaderDone, start post-loader FPS monitor, and refresh ScrollTrigger cleanly
  useEffect(() => {
    if (!loaderDone) return;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("loaderDone"));
    }
    const stopMonitor = startFpsMonitor(gsap);
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    return () => {
      stopMonitor();
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [loaderDone]);

  return (
    <LoaderContext.Provider value={{ loaderDone }}>
      <SmoothScrollProvider locked={!loaderDone}>
        <div className="flex min-h-screen flex-col bg-transparent text-[#F4F2FF] relative selection:bg-[#38BDF8] selection:text-[#181820] overflow-x-clip">
          <AtmosphereBackground />
          <AmbientSky />
          <DepthDiveLoader onComplete={handleLoaderComplete} />
          <RouteScrollManager />
          <Navbar />
          <div className="flex-1 relative z-10">
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Home introFinished={loaderDone} />} />
                <Route path="/work" element={<WorkTree />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
          <BottomRulerNav />
          <Toast />
        </div>
        {/* Static vignette, 128px matte grain tile, and black rounded frame cutout above everything (including loader) */}
        <div className="matte" id="matte" aria-hidden="true" />
        <div className="vig" aria-hidden="true" />
        <div className="frame" aria-hidden="true" />
      </SmoothScrollProvider>
    </LoaderContext.Provider>
  );
}

export default App;
