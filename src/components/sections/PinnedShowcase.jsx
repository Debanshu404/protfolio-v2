import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { 
  Code2, 
  Terminal, 
  Layers, 
  Zap, 
  CheckCircle2, 
  ExternalLink,
  ShieldCheck,
  Activity,
  Network,
  ChevronDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLoaderDone } from "@/context/LoaderContext";
import { isLiteMode } from "@/lib/liteMode";

gsap.registerPlugin(ScrollTrigger);

export function PinnedShowcase() {
  const loaderDone = useLoaderDone();
  const containerRef = useRef(null);
  const pinTriggerRef = useRef(null);
  const centerpieceRef = useRef(null);
  
  // Giant background text refs
  const textBuildRef = useRef(null);
  const textDesignRef = useRef(null);
  const textScaleRef = useRef(null);
  
  // Side panel refs
  const panel1Ref = useRef(null);
  const panel2Ref = useRef(null);
  const panel3Ref = useRef(null);
  
  const chapterHeaderRef = useRef(null);
  const chapterTitleRef = useRef(null);
  const chapterSeqRef = useRef(null);
  const panelCardRefs = useRef([null, null, null]);
  const [lite, setLite] = useState(() => isLiteMode());

  useEffect(() => {
    const onLite = () => setLite(true);
    window.addEventListener("lite", onLite);
    return () => window.removeEventListener("lite", onLite);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!loaderDone || !pinTriggerRef.current) return;

    const ctx = gsap.context(() => {
      const chapterTitles = [
        "SEQUENCE 01 // CORE MERN ARCHITECTURE",
        "SEQUENCE 02 // DUAL INTERNSHIPS",
        "SEQUENCE 03 // DEPTH & CREDENTIALS",
      ];
      let lastChapter = 1;

      const applyChapterDom = (ch) => {
        if (chapterTitleRef.current) {
          chapterTitleRef.current.textContent = chapterTitles[ch - 1];
        }
        if (chapterSeqRef.current) {
          chapterSeqRef.current.textContent = `Sequence ${ch} of 3`;
        }
        panelCardRefs.current.forEach((cardEl, idx) => {
          if (!cardEl) return;
          const active = idx + 1 === ch;
          cardEl.classList.toggle("border-[#38BDF8]/60", active);
          cardEl.classList.toggle("ring-1", active);
          cardEl.classList.toggle("ring-[#38BDF8]/40", active);
          cardEl.classList.toggle("border-white/10", !active);
        });
      };

      const mm = gsap.matchMedia();

      // DESKTOP: Master GSAP Scroll-Pinned Sequence
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        // 1. Scrubbed Entrance Transition: Hero -> Sequence 01 // CORE ARCHITECTURE
        const entranceTl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 95%",
            end: "top top",
            scrub: 0.4,
            refreshPriority: 9,
          },
        });

        entranceTl
          .fromTo(
            centerpieceRef.current,
            { y: 75, scale: 0.90, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, ease: "power2.out" },
            0.1
          )
          .fromTo(
            panel1Ref.current,
            { x: -60, opacity: 0 },
            { x: 0, opacity: 1, ease: "power2.out" },
            0.15
          )
          .fromTo(
            textBuildRef.current,
            { y: 45, opacity: 0 },
            { y: 0, opacity: 0.55, ease: "power2.out" },
            0.05
          )
          .fromTo(
            chapterHeaderRef.current,
            { y: -25, opacity: 0 },
            { y: 0, opacity: 1, ease: "power2.out" },
            0.1
          );

        // 2. Master Pinned Chapter Sequence (30% shorter pin range in Lite Mode)
        const tl = gsap.timeline({
          scrollTrigger: {
            id: "pinned-showcase-master",
            trigger: pinTriggerRef.current,
            start: "top top",
            end: lite ? "+=2240" : "+=3200",
            pin: true,
            pinSpacing: true,
            scrub: 0.5,
            anticipatePin: 1,
            refreshPriority: 8,
            onUpdate: (self) => {
              const p = self.progress;
              const ch = p < 0.35 ? 1 : p < 0.70 ? 2 : 3;
              if (ch !== lastChapter) {
                lastChapter = ch;
                applyChapterDom(ch);
              }
            },
          },
        });

        // CHAPTER 1 HOLD (0 to 1.2): Sequence 01 // CORE ARCHITECTURE is stable & clearly readable

        // CHAPTER 1 -> CHAPTER 2 TRANSITION (1.2 to 2.8)
        tl.to(
          centerpieceRef.current,
          {
            rotateY: -5,
            rotateX: 3,
            scale: 1.03,
            duration: 1.6,
            ease: "power1.inOut",
          },
          1.2
        )
          .to(textBuildRef.current, { opacity: 0, y: -90, scale: 0.95, duration: 1.2, ease: "power2.in" }, 1.4)
          .fromTo(
            textDesignRef.current,
            { opacity: 0, y: 90, scale: 1.05 },
            { opacity: 0.55, y: 0, scale: 1, duration: 1.2, ease: "power2.out" },
            2.0
          )
          .to(panel1Ref.current, { opacity: 0, x: -140, scale: 0.9, duration: 1.2, ease: "power2.in" }, 1.4)
          .fromTo(panel2Ref.current, { opacity: 0, x: 140, scale: 0.9 }, { opacity: 1, x: 0, scale: 1, duration: 1.2, ease: "power2.out" }, 2.0)

        // CHAPTER 2 HOLD (2.8 to 3.8): Sequence 02 // TORQ INTERNSHIP is stable & clearly readable

        // CHAPTER 2 -> CHAPTER 3 TRANSITION (3.8 to 5.4)
          .to(
            centerpieceRef.current,
            {
              rotateY: 5,
              rotateX: -2,
              scale: 1.02,
              duration: 1.6,
              ease: "power1.inOut",
            },
            3.8
          )
          .to(textDesignRef.current, { opacity: 0, y: -90, scale: 0.95, duration: 1.2, ease: "power2.in" }, 4.0)
          .fromTo(
            textScaleRef.current,
            { opacity: 0, y: 90, scale: 1.05 },
            { opacity: 0.55, y: 0, scale: 1, duration: 1.2, ease: "power2.out" },
            4.6
          )
          .to(panel2Ref.current, { opacity: 0, x: 140, scale: 0.9, duration: 1.2, ease: "power2.in" }, 4.0)
          .fromTo(panel3Ref.current, { opacity: 0, x: -140, scale: 0.9 }, { opacity: 1, x: 0, scale: 1, duration: 1.2, ease: "power2.out" }, 4.6)

        // CHAPTER 3 HOLD & RELEASE (5.4 to 6.2)
          .to(
            centerpieceRef.current,
            {
              scale: 0.96,
              opacity: 0.9,
              rotateY: 0,
              rotateX: 0,
              duration: 0.8,
              ease: "power2.inOut",
            },
            5.8
          );
      });

      // MOBILE: Active scroll triggers on each sequence panel
      mm.add("(max-width: 767px)", () => {
        // Chapter Header Reveal
        if (chapterHeaderRef.current) {
          gsap.fromTo(
            chapterHeaderRef.current,
            { opacity: 0, y: -15 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top 90%",
                toggleActions: "play none none none",
              },
            }
          );
        }

        // Centerpiece Console Scroll Entrance
        if (centerpieceRef.current) {
          gsap.fromTo(
            centerpieceRef.current,
            { opacity: 0, y: 40, scale: 0.94 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: centerpieceRef.current,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            }
          );
        }

        // Panel 1 Scroll Trigger
        if (panel1Ref.current) {
          gsap.fromTo(
            panel1Ref.current,
            { opacity: 0, y: 35, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: panel1Ref.current,
                start: "top 85%",
                onEnter: () => applyChapterDom(1),
                onEnterBack: () => applyChapterDom(1),
              },
            }
          );
        }

        // Panel 2 Scroll Trigger
        if (panel2Ref.current) {
          gsap.fromTo(
            panel2Ref.current,
            { opacity: 0, y: 35, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: panel2Ref.current,
                start: "top 85%",
                onEnter: () => applyChapterDom(2),
                onEnterBack: () => applyChapterDom(2),
              },
            }
          );
        }

        // Panel 3 Scroll Trigger
        if (panel3Ref.current) {
          gsap.fromTo(
            panel3Ref.current,
            { opacity: 0, y: 35, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: panel3Ref.current,
                start: "top 85%",
                onEnter: () => applyChapterDom(3),
                onEnterBack: () => applyChapterDom(3),
              },
            }
          );
        }
      });

      return () => mm.revert();
    }, pinTriggerRef.current);

    return () => ctx.revert();
  }, [loaderDone, lite]);

  return (
    <section ref={containerRef} id="showcase" className="relative z-20 w-full bg-transparent text-[#111111] dark:text-[#F4F4F5] overflow-visible isolate">
      
      {/* Pinned / Responsive Viewport Container */}
      <div
        ref={pinTriggerRef}
        className="relative min-h-[100svh] md:h-[100svh] w-full flex flex-col md:flex-row items-center justify-center overflow-visible md:overflow-hidden px-4 sm:px-8 pt-10 pb-8 md:py-0 select-none"
      >
        {/* Subtle Ambient Glow for mobile depth */}
        <div
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background: "radial-gradient(ellipse 90% 50% at 50% 24%, rgba(56, 189, 248, 0.065), transparent 70%)",
          }}
          aria-hidden="true"
        />

        {/* 1. GIANT WATERMARK TEXT LAYER (Subtle on mobile, full backdrop on desktop) */}
        <div className="pointer-events-none absolute inset-0 z-0 flex items-start pt-16 md:pt-0 md:items-center justify-center font-display font-black text-[26vw] sm:text-[24vw] md:text-[23vw] leading-none uppercase tracking-tighter">
          <span
            ref={textBuildRef}
            className="absolute text-white/15 md:text-white/45 select-none tracking-tighter"
            style={{ opacity: 0.55 }}
          >
            BUILD
          </span>
          <span
            ref={textDesignRef}
            className="absolute text-zinc-900/40 dark:text-white/45 select-none tracking-tighter opacity-0"
          >
            DESIGN
          </span>
          <span
            ref={textScaleRef}
            className="absolute text-zinc-900/40 dark:text-white/45 select-none tracking-tighter opacity-0"
          >
            SCALE
          </span>
        </div>

        {/* 2. CHAPTER INDICATOR HEADER */}
        <div
          ref={chapterHeaderRef}
          className="w-full max-w-6xl mx-auto flex items-center justify-between px-2 pb-6 md:pb-0 md:absolute md:top-8 md:left-8 md:right-8 z-30 pointer-events-none"
        >
          <div className="flex items-center gap-2 font-mono text-[10px] sm:text-xs text-[#38BDF8]">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8] flex-shrink-0" />
            <h2
              ref={chapterTitleRef}
              className="font-semibold tracking-wider uppercase text-zinc-800 dark:text-zinc-200 truncate text-[10px] sm:text-xs"
            >
              SEQUENCE 01 // CORE MERN ARCHITECTURE
            </h2>
          </div>
          <div className="font-mono text-xs text-zinc-400 dark:text-zinc-500 hidden sm:block">
            Scroll to advance chapter →
          </div>
        </div>

        {/* 3. PINNED CENTERPIECE OBJECT (Frosted Glass Translucency) */}
        <div
          ref={centerpieceRef}
          className="relative z-10 w-full max-w-md sm:max-w-lg lg:max-w-xl mx-auto my-6 md:my-0"
          style={{ transformPerspective: 1000 }}
        >
          <div className="rounded-3xl border border-white/20 bg-zinc-950/90 p-4 sm:p-7 shadow-2xl transition-all text-left">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200 font-bold pl-1.5">
                  debanshu.engine.tsx
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] sm:text-[11px] text-[#38BDF8] bg-sky-100/80 dark:bg-[#38BDF8]/20 px-2.5 py-0.5 rounded-full border border-[#38BDF8]/30 font-bold">
                  {`v2026 // STABLE`}
                </span>
              </div>
            </div>

            {/* Code Body */}
            <div className="py-4 font-mono text-[10.5px] sm:text-xs md:text-[13px] leading-relaxed text-zinc-100 space-y-1.5 overflow-hidden">
              <div className="text-zinc-400 font-semibold">// Fullstack Developer Profile</div>
              <div>
                <span className="text-[#38BDF8] font-extrabold">const</span>{" "}
                <span className="text-white font-bold">developer</span> = {"{"}
              </div>
              <div className="pl-2.5 sm:pl-4">
                <span className="text-zinc-400 font-medium">name:</span>{" "}
                <span className="text-white font-bold">&quot;Debanshu Pati&quot;</span>,
              </div>
              <div className="pl-2.5 sm:pl-4">
                <span className="text-zinc-400 font-medium">education:</span>{" "}
                <span className="text-[#38BDF8] font-bold">&quot;B.Tech CSE (8.14)&quot;</span>,
              </div>
              <div className="pl-2.5 sm:pl-4 whitespace-nowrap">
                <span className="text-zinc-400 font-medium">internships:</span>{" "}
                <span className="text-zinc-100 font-semibold">[&quot;MindBrain&quot;, &quot;Torq&quot;]</span>,
              </div>
              <div className="pl-2.5 sm:pl-4">
                <span className="text-zinc-400 font-medium">flagship:</span>{" "}
                <span className="text-white font-extrabold">&quot;UPI Sathi (Socket.io)&quot;</span>,
              </div>
              <div className="pl-2.5 sm:pl-4">
                <span className="text-zinc-400 font-medium">pagespeed:</span>{" "}
                <span className="text-[#38BDF8] font-extrabold">&quot;90+ Verified&quot;</span>
              </div>
              <div>{"};"}</div>
            </div>

            {/* Console Action Footer */}
            <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10.5px] sm:text-xs font-mono">
              <div className="flex items-center gap-1.5 text-zinc-300 font-medium truncate">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8] flex-shrink-0" />
                <span className="truncate">status: active_scroll_lock</span>
              </div>
              <span ref={chapterSeqRef} className="text-zinc-400 font-semibold whitespace-nowrap flex-shrink-0">Sequence 1 of 3</span>
            </div>

          </div>
        </div>

        {/* 4. SIDE CONTENT PANELS (Desktop absolute offsets / Mobile stacked triggers) */}
        <div className="relative md:absolute inset-0 z-20 pointer-events-none flex flex-col md:flex-row items-center justify-between w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 gap-5 md:gap-0">
          
          {/* Panel 1 (Sequence 01) */}
          <div
            ref={panel1Ref}
            className="w-full sm:w-[290px] lg:w-[320px] xl:w-[340px] pointer-events-auto md:absolute md:left-4 lg:left-8 xl:left-12"
          >
            <div
              ref={(el) => (panelCardRefs.current[0] = el)}
              className="p-5 sm:p-6 rounded-2xl bg-zinc-950/95 border shadow-2xl space-y-3 text-left transition-colors duration-200 border-[#38BDF8]/60 ring-1 ring-[#38BDF8]/40"
            >
              <Badge variant="orange" className="text-[10px] uppercase font-bold">
                01 // MERN & Real-Time
              </Badge>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                UPI Sathi P2P Cash Exchange
              </h3>
              <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                Designed a real-time request-accept-complete flow with Socket.io that matches nearby users to swap cash for UPI, with Google OAuth & OTP verification.
              </p>
              <div className="pt-2 flex items-center gap-3 text-xs font-mono text-zinc-400">
                <span className="font-bold text-white">Socket.io Engine</span>
                <span>•</span>
                <span className="text-[#38BDF8] font-semibold">OAuth + OTP</span>
              </div>
            </div>
          </div>

          {/* Panel 2 (Sequence 02) */}
          <div
            ref={panel2Ref}
            className="w-full sm:w-[290px] lg:w-[320px] xl:w-[340px] pointer-events-auto md:opacity-0 md:absolute md:right-4 lg:right-8 xl:right-12"
          >
            <div
              ref={(el) => (panelCardRefs.current[1] = el)}
              className="p-5 sm:p-6 rounded-2xl bg-zinc-950/95 border shadow-2xl space-y-3 text-left transition-colors duration-200 border-white/10"
            >
              <Badge variant="orange" className="text-[10px] uppercase font-bold">
                02 // Dual Internships
              </Badge>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                MindBrain & Torq Designs
              </h3>
              <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                Engineered 8+ Express endpoints on MongoDB at MindBrain. Shipped 8 of 10 client pages with 15+ reusable React components and 90+ PageSpeed at Torq.
              </p>
              <div className="pt-2 grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
                  <span className="text-[10px] text-zinc-400 block">ENDPOINTS</span>
                  <span className="font-bold text-[#38BDF8]">8+ Express APIs</span>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
                  <span className="text-[10px] text-zinc-400 block">PAGESPEED</span>
                  <span className="font-bold text-white">90+ Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Panel 3 (Sequence 03) */}
          <div
            ref={panel3Ref}
            className="w-full sm:w-[290px] lg:w-[320px] xl:w-[340px] pointer-events-auto md:opacity-0 md:absolute md:left-4 lg:left-8 xl:left-12"
          >
            <div
              ref={(el) => (panelCardRefs.current[2] = el)}
              className="p-5 sm:p-6 rounded-2xl bg-zinc-950/95 border shadow-2xl space-y-3 text-left transition-colors duration-200 border-white/10"
            >
              <Badge variant="orange" className="text-[10px] uppercase font-bold">
                03 // Depth &amp; Credentials
              </Badge>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                Vault Storage &amp; 5 IBM Certs
              </h3>
              <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                Built Vault for files up to 2GB with cookie auth &amp; UID control. College shortlisted for Smart India Hackathon (SIH) with 5 IBM certifications.
              </p>
              <div className="pt-2 flex items-center gap-3 text-xs font-mono text-zinc-400">
                <span className="font-bold text-white">5 IBM Certs</span>
                <span>•</span>
                <span className="text-[#38BDF8] font-semibold">SIH (College Shortlist)</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

export default PinnedShowcase;
