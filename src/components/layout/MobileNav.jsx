import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ArrowRight, Github, Linkedin, Mail, Code2, FileText, ArrowUpRight } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function MobileNav({ navLinks }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = usePortfolioStore((state) => state.activeSection);

  const handleNavClick = (e, link) => {
    setOpen(false);
    if (link.isRoute) {
      navigate(link.href);
      return;
    }

    if (location.pathname !== "/") {
      navigate("/" + link.href);
      return;
    }

    const targetId = link.href.replace("#", "");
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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/5 md:hidden shadow-sm transition-colors"
          aria-label="Open Navigation Menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85vw] max-w-xs flex flex-col justify-between p-6 bg-white dark:bg-[#212129] text-[#111111] dark:text-[#F4F4F5] border-black/10 dark:border-white/10 transition-colors">
        <div>
          <SheetHeader className="mb-6 text-left border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141416] dark:bg-white text-white dark:text-black">
                <span className="font-mono text-xs font-bold">DP</span>
              </div>
              <SheetTitle className="font-display text-base font-bold text-[#111111] dark:text-[#F4F4F5]">
                Debanshu Pati
              </SheetTitle>
            </div>
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">MERN Stack Specialist</p>
          </SheetHeader>

          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const isActive =
                (location.pathname === "/" && activeSection === link.id) ||
                (link.isRoute && location.pathname === link.href);

              return (
                <button
                  key={link.id}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 font-sans text-sm transition-all text-left ${
                    isActive
                      ? "bg-[#141416] dark:bg-white text-white dark:text-black font-medium shadow-sm"
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs ${isActive ? "text-[#38BDF8] dark:text-[#38BDF8]" : "text-zinc-400"}`}>
                      {link.code}
                    </span>
                    <span>{link.label}</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-5 border-t border-black/[0.06] dark:border-white/[0.08]">
          <a
            href="/Debanshu_Pati_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full py-2.5 px-4 font-mono text-xs font-semibold border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8] hover:bg-[#38BDF8] hover:text-zinc-950 transition-all"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>View Resume (PDF)</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <Button
            variant="default"
            className="w-full justify-center gap-2 rounded-full py-2.5"
            onClick={(e) =>
              handleNavClick(e, { href: "#contact", id: "contact", isRoute: false })
            }
          >
            <span>Get in Touch</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="flex items-center justify-center gap-3 text-zinc-600 dark:text-zinc-400 pt-2">
            <a
              href="https://github.com/Debanshu404"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors"
              aria-label="GitHub Profile"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com/in/debanshu-pati-043636282"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://leetcode.com/u/Debanshu_pati"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors"
              aria-label="LeetCode Profile"
            >
              <Code2 className="h-4 w-4" />
            </a>
            <a
              href="mailto:debanshupati18@gmail.com"
              className="p-2 rounded-full border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 hover:text-black dark:hover:text-white transition-colors"
              aria-label="Send Email"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default MobileNav;
