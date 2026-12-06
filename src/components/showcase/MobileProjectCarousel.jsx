import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Github, ArrowRight, Layers, Smartphone } from "lucide-react";
import { CAROUSEL_PROJECTS } from "@/data/showcaseProjects";
import { Badge } from "@/components/ui/badge";

export function MobileProjectCarousel({ forceVisible = false }) {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.offsetWidth * 0.85;
    const index = Math.round(el.scrollLeft / cardWidth);
    setActiveIndex(Math.max(0, Math.min(CAROUSEL_PROJECTS.length - 1, index)));
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={
        forceVisible
          ? "relative w-full py-10 max-w-6xl mx-auto select-none"
          : "relative w-full pt-4 pb-16 md:hidden select-none overflow-hidden"
      }
    >
      {/* Feathered obsidian stage backdrop matching desktop 3D theater */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 95% 68% at 50% 48%, rgba(5, 6, 12, 0.88), rgba(9, 11, 18, 0.52) 60%, transparent 90%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[240px] rounded-full"
        style={{ background: "radial-gradient(closest-side, rgba(56, 189, 248, 0.08), transparent)" }}
        aria-hidden="true"
      />

      {/* Header & Swipe Cue */}
      <div className="relative z-10 px-5 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#38BDF8]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
          <span>FLAGSHIP PROJECTS ({CAROUSEL_PROJECTS.length})</span>
        </div>
        <span className="font-mono text-[11px] text-zinc-400">
          Swipe to explore →
        </span>
      </div>

      {/* Native Smooth Touch Snap Track */}
      <div
        ref={scrollRef}
        className="relative z-10 flex overflow-x-auto snap-x snap-mandatory gap-4 px-5 pb-5 pt-1 scrollbar-none no-scrollbar touch-pan-x"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        {CAROUSEL_PROJECTS.map((proj, idx) => (
          <div
            key={proj.id}
            className="w-[86vw] max-w-[340px] flex-shrink-0 snap-center rounded-2xl border border-white/15 bg-[#0c0e15]/95 p-4 shadow-[0_16px_44px_rgba(0,0,0,0.65)] flex flex-col justify-between"
          >
            {/* Top Bar */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8] px-2.5 py-0.5 rounded-full bg-[#38BDF8]/10 border border-[#38BDF8]/25">
                  {proj.categoryLabel}
                </span>
                <span className="text-zinc-500 font-mono text-xs">
                  0{idx + 1} / 0{CAROUSEL_PROJECTS.length}
                </span>
              </div>

              {/* Title & Headline */}
              <h3 className="font-display text-2xl font-bold text-white tracking-tight leading-tight">
                {proj.title}
              </h3>
              <p className="font-serif text-sm text-[#38BDF8] mt-0.5 italic">
                {proj.headline}
              </p>

              {/* Clean App Showcase Visual (zero text overlay obscuring the app UI) */}
              <div className="relative mt-3.5 aspect-video w-full rounded-xl overflow-hidden border border-white/15 bg-[#090b10] shadow-inner">
                <img
                  src={proj.image}
                  alt={proj.title}
                  width="640"
                  height="360"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              {/* Tagline / Problem Solved */}
              <p className="sans text-xs text-zinc-300 mt-3.5 leading-relaxed font-normal">
                {proj.tagline}
              </p>
            </div>

            {/* Actions: Live Demo + GitHub */}
            <div className="pt-4 mt-3.5 border-t border-white/10 flex items-center justify-between gap-2.5">
              {proj.liveUrl ? (
                <>
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-zinc-950 font-mono text-xs font-bold hover:bg-[#38BDF8] transition-all shadow-sm active:scale-95"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full border border-white/20 bg-white/[0.04] text-zinc-200 font-mono text-xs font-semibold hover:bg-white/10 transition-all active:scale-95"
                      title="View Source on GitHub"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                </>
              ) : (
                proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white text-zinc-950 font-mono text-xs font-bold hover:bg-[#38BDF8] transition-all shadow-sm active:scale-95"
                  >
                    <Github className="w-4 h-4" />
                    <span>View on GitHub</span>
                  </a>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Indicator Dots */}
      <div className="relative z-10 flex items-center justify-center gap-2 mt-1">
        {CAROUSEL_PROJECTS.map((_, dotIdx) => (
          <span
            key={dotIdx}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              activeIndex === dotIdx ? "w-6 bg-[#38BDF8]" : "w-1.5 bg-white/20"
            }`}
          />
        ))}
      </div>

      {/* Directory Archive Button */}
      <div className="relative z-10 mt-5 px-5 flex justify-center">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/20 bg-black/50 text-xs font-mono text-zinc-200 hover:text-white hover:border-[#38BDF8]/50 transition-all shadow-sm"
        >
          <span>Explore All Projects Archive</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
        </Link>
      </div>
    </div>
  );
}

export default MobileProjectCarousel;
