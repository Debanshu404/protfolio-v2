import React, { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { MobileNav } from "./MobileNav";

export function Navbar() {
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const applyInHero = (inHero) => {
      header.style.transform = inHero ? "translate3d(0, 0, 0)" : "translate3d(0, -110%, 0)";
      header.style.opacity = inHero ? "1" : "0";
      header.style.pointerEvents = inHero ? "auto" : "none";
    };

    if (location.pathname !== "/") {
      applyInHero(true);
      return;
    }

    // Never touch window.innerHeight / offsetHeight / scrollY synchronously during initial mount commit
    let heroThreshold = 600;
    let lastInHero = true;
    applyInHero(true);

    const measureHero = () => {
      const heroEl = document.getElementById("hero");
      heroThreshold = ((heroEl?.offsetHeight || window.innerHeight) || 1) * 0.72;
    };

    const handleScroll = (e) => {
      const y = typeof e?.scroll === "number" ? e.scroll : window.scrollY;
      const inHero = y <= heroThreshold;
      if (lastInHero !== inHero) {
        lastInHero = inHero;
        applyInHero(inHero);
      }
    };

    let boundLenis = null;
    const attachLenis = (lenisInstance) => {
      if (!lenisInstance || boundLenis === lenisInstance) return;
      if (boundLenis) boundLenis.off("scroll", handleScroll);
      else window.removeEventListener("scroll", handleScroll);
      boundLenis = lenisInstance;
      boundLenis.on("scroll", handleScroll);
    };

    if (window.__lenis) {
      attachLenis(window.__lenis);
    } else {
      window.addEventListener("scroll", handleScroll, { passive: true });
    }

    const onLenisReady = (e) => attachLenis(e.detail || window.__lenis);
    window.addEventListener("lenisReady", onLenisReady);
    window.addEventListener("resize", measureHero, { passive: true });
    ScrollTrigger.addEventListener("refresh", measureHero);

    return () => {
      window.removeEventListener("lenisReady", onLenisReady);
      window.removeEventListener("resize", measureHero);
      ScrollTrigger.removeEventListener("refresh", measureHero);
      if (boundLenis) {
        boundLenis.off("scroll", handleScroll);
      } else {
        window.removeEventListener("scroll", handleScroll);
      }
    };
  }, [location.pathname]);

  const navLinks = [
    { id: "hero", label: "HELLO", code: "01", href: "#hero", isRoute: false },
    { id: "featured-work", label: "WORK", code: "02", href: "#featured-work", isRoute: false },
    { id: "about", label: "ABOUT", code: "03", href: "#about", isRoute: false },
    { id: "contact", label: "CONTACT", code: "04", href: "#contact", isRoute: false },
  ];

  const handleNavClick = (e, targetId) => {
    e.preventDefault();

    if (location.pathname !== "/") {
      navigate("/#" + targetId);
      return;
    }

    const elem = document.getElementById(targetId);
    if (elem) {
      if (window.__lenis) {
        window.__lenis.scrollTo(elem, { offset: -20 });
      } else {
        elem.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      ref={headerRef}
      style={{
        top: "calc(var(--frame) + 10px)",
        left: "var(--frame)",
        right: "var(--frame)",
        zIndex: 120,
        transition: "transform 0.35s ease-out, opacity 0.35s ease-out",
        willChange: "transform, opacity",
      }}
      data-nav-fade
      className="fixed z-[120] bg-transparent py-4 sm:py-5"
    >
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-10 flex items-center justify-between">
        {/* Left: Brand Name + Status Pill */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/"
            onClick={() => {
              if (window.__lenis) {
                window.__lenis.scrollTo(0);
              } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="font-mono text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-[#F4F2FF] hover:text-[#38BDF8] transition-colors"
          >
            DEBANSHU PATI
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-sans font-medium text-[#F4F2FF]/90 bg-[#14141c]/80 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-[#7CE38B] animate-pulse" />
            <span className="hidden xs:inline">Open to Full-Time Roles</span>
            <span className="xs:hidden">Available</span>
          </div>
        </div>

        {/* Right: WORK / ABOUT / CONTACT / RESUME */}
        <div className="flex items-center gap-5 sm:gap-7">
          <nav className="hidden sm:flex items-center gap-6 font-mono text-xs tracking-widest uppercase text-[#BABAFB]/85">
            <a
              href="#featured-work"
              onClick={(e) => handleNavClick(e, "featured-work")}
              className="hover:text-white transition-colors"
            >
              WORK
            </a>
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, "about")}
              className="hover:text-white transition-colors"
            >
              ABOUT
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, "contact")}
              className="hover:text-white transition-colors"
            >
              CONTACT
            </a>
            <a
              href="/Debanshu_Pati_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8] hover:bg-[#38BDF8] hover:text-zinc-950 transition-colors font-semibold"
              title="Download Debanshu Pati Resume PDF"
            >
              <span>RESUME</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </nav>

          {/* Mobile Sheet Menu */}
          <div className="sm:hidden">
            <MobileNav navLinks={navLinks} />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
