import React from "react";
import { Link } from "react-router-dom";
import { Github, Linkedin, Mail, Code2, ArrowUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function FooterComponent() {
  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToContact = () => {
    const elem = document.getElementById("contact");
    if (elem) {
      if (window.__lenis) {
        window.__lenis.scrollTo(elem, { offset: -20, duration: 1.0 });
      } else {
        elem.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <footer className="relative bg-transparent text-white overflow-hidden pt-8">
      {/* Seamless atmospheric fade into lower footer depth (zero horizontal cut line) */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#10121a]/75 to-[#090a0f]"
        aria-hidden="true"
      />

      {/* Rounded Floating Collaboration CTA Card */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mb-4">
        <div className="rounded-3xl bg-gradient-to-r from-[#1c202b]/85 via-[#252b3b]/80 to-[#2b3042]/85 border border-white/10 text-white py-10 px-6 sm:px-10 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left space-y-1">
              <span className="font-mono text-xs uppercase tracking-widest text-[#38BDF8] font-semibold block">
                COLLABORATION &amp; HIRING
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Ready to build something high-impact?
              </h3>
              <p className="text-sm text-zinc-300 font-sans font-light">
                High-performance frontend &amp; backend code without unnecessary complexity.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="default"
                size="lg"
                onClick={scrollToContact}
                className="gap-2 font-sans text-sm rounded-full px-7 shadow-xl shadow-black/20"
              >
                <span>Get in Touch</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dark Footer */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 text-zinc-400">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/10">
          
          {/* Brand & Sign-off */}
          <div className="flex flex-col items-center md:items-start gap-2 text-center md:text-left">
            <div className="flex items-center gap-2 font-mono text-sm text-zinc-300">
              <span className="text-[#38BDF8] font-bold">❯</span>
              <span className="font-semibold text-white font-display text-base">Debanshu Pati</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-400 font-sans text-xs">MERN Stack Specialist</span>
            </div>
            <p className="font-mono text-xs text-zinc-500">
              console.log(<span className="text-[#38BDF8]">"Built with precision and care."</span>);
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-2.5">
            <a
              href="mailto:debanshupati18@gmail.com"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-[#38BDF8] hover:text-[#181820] hover:border-transparent transition-all"
              title="Email Debanshu"
              aria-label="Send email"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/Debanshu404"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-[#38BDF8] hover:text-[#181820] hover:border-transparent transition-all"
              title="GitHub Profile"
              aria-label="GitHub Profile"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com/in/debanshu-pati-043636282"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-[#38BDF8] hover:text-[#181820] hover:border-transparent transition-all"
              title="LinkedIn Profile"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://leetcode.com/u/Debanshu_pati"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-[#38BDF8] hover:text-[#181820] hover:border-transparent transition-all"
              title="LeetCode Profile"
              aria-label="LeetCode Profile"
            >
              <Code2 className="h-4 w-4" />
            </a>
            <button
              onClick={scrollToTop}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition-all ml-2"
              title="Scroll to top"
              aria-label="Scroll to top of page"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 pb-12 sm:pb-4 text-xs text-zinc-500 font-sans">
          <p>© {new Date().getFullYear()} Debanshu Pati. Editorial Portfolio.</p>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-zinc-300 transition-colors">Home</Link>
            <Link to="/work" className="hover:text-zinc-300 transition-colors">Work Tree</Link>
            <a href="#contact" className="hover:text-zinc-300 transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export const Footer = React.memo(FooterComponent);
export default Footer;
