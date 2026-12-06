import React, { useState } from "react";
import { Mail, Phone, Copy, Check, Send, Github, Linkedin, Code2, MessageSquare, ArrowUpRight, Globe } from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { Button } from "@/components/ui/button";
import { useClipboard } from "@/hooks/useClipboard";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { sendContactMessage } from "@/lib/emailService";

function ContactComponent() {
  const { copied, copy } = useClipboard();
  const showToast = usePortfolioStore((state) => state.showToast);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await sendContactMessage(formData);
      setLoading(false);
      setSubmitted(true);
      showToast(res.message || "Message sent successfully!", "success");
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      setLoading(false);
      showToast(err.message || "Failed to send message", "error");
    }
  };

  const socialChannels = [
    {
      name: "GitHub",
      handle: "github.com/Debanshu404",
      url: "https://github.com/Debanshu404",
      icon: <Github className="h-4 w-4" />,
    },
    {
      name: "LinkedIn",
      handle: "in/debanshu-pati-043636282",
      url: "https://linkedin.com/in/debanshu-pati-043636282",
      icon: <Linkedin className="h-4 w-4" />,
    },
    {
      name: "LeetCode",
      handle: "leetcode.com/u/Debanshu_pati",
      url: "https://leetcode.com/u/Debanshu_pati",
      icon: <Code2 className="h-4 w-4" />,
    },
    {
      name: "Portfolio Domain",
      handle: "debanshupati.dev",
      url: "https://debanshupati.dev",
      icon: <Globe className="h-4 w-4" />,
    },
  ];

  return (
    <div className="relative py-4 sm:py-8 px-2 sm:px-4 bg-transparent text-[#F4F4F5] overflow-visible">
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Section Header */}
        <ScrollReveal className="mb-12">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#38BDF8] mb-3 font-medium">
              <span>05 // INITIATE_CONTACT</span>
              <span className="h-px w-12 bg-[#38BDF8]/30" />
            </div>
            <h2 className="editorial-headline text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F4F4F5]">
              Get in Touch
            </h2>
            <p className="text-zinc-300 font-normal text-xl sm:text-2xl lg:text-3xl font-display pt-1">
              Open to full-time roles · Remote or On-site
            </p>
            <p className="text-zinc-400 font-mono text-xs sm:text-sm pt-1">
              Based in Odisha, India · Open to relocation · I reply within 24 hours
            </p>
          </div>
        </ScrollReveal>

        {/* Minimalist 2-Column Split (No Boxy Card Clutter) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          
          {/* Left Column: Direct Communication Channels (5 cols) */}
          <ScrollReveal delay={0.1} className="lg:col-span-5 space-y-6">
            
            {/* Quick Email & Phone Strip */}
            <div className="space-y-4 pb-6 border-b border-white/10">
              <div className="space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#38BDF8] font-semibold">
                  PRIMARY EMAIL
                </span>
                <div className="flex items-center justify-between gap-3">
                  <a
                    href="mailto:debanshupati18@gmail.com"
                    className="font-display text-lg sm:text-xl font-bold text-white hover:text-[#38BDF8] transition-colors break-all"
                  >
                    debanshupati18@gmail.com
                  </a>
                  <button
                    onClick={() => copy("debanshupati18@gmail.com", "Email copied to clipboard!")}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-[#38BDF8] hover:text-black transition-all flex-shrink-0"
                    title="Copy email address"
                    aria-label="Copy email address"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                  PHONE & WHATSAPP
                </span>
                <p className="font-display text-base font-semibold text-white">
                  +91-7978304425
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 pt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                <span>Response turnaround: &lt; 24 hours</span>
              </div>
            </div>

            {/* Social Channels List (Clean list items with border-b) */}
            <div className="space-y-1">
              <span className="font-mono text-xs uppercase tracking-wider text-zinc-400 font-semibold block mb-2">
                VERIFIED PROFILES:
              </span>
              {socialChannels.map((channel) => (
                <a
                  key={channel.name}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-3 border-b border-white/10 hover:border-[#38BDF8]/60 text-zinc-300 hover:text-white transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-zinc-400 group-hover:text-[#38BDF8] transition-colors">
                      {channel.icon}
                    </div>
                    <div>
                      <span className="font-display text-sm font-semibold block text-white">
                        {channel.name}
                      </span>
                      <span className="font-mono text-xs text-zinc-400 group-hover:text-zinc-300">
                        {channel.handle}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-[#38BDF8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              ))}
            </div>

          </ScrollReveal>

          {/* Right Column: Clean Streamlined Message Form (7 cols) */}
          <ScrollReveal delay={0.2} className="lg:col-span-7">
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-white/10">
                <MessageSquare className="h-4 w-4 text-[#38BDF8]" />
                <h3 className="font-display text-lg font-bold text-white">
                  Send a Direct Message
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 font-sans">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-zinc-300 font-medium block text-xs" htmlFor="name">
                      Your Name <span className="text-[#38BDF8]">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Recruiter or Engineering Lead"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-white placeholder:text-zinc-500 focus:border-[#38BDF8] focus:bg-white/[0.08] focus:outline-none transition-all text-sm font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-300 font-medium block text-xs" htmlFor="email">
                      Email Address <span className="text-[#38BDF8]">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="team@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-white placeholder:text-zinc-500 focus:border-[#38BDF8] focus:bg-white/[0.08] focus:outline-none transition-all text-sm font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-zinc-300 font-medium block text-xs" htmlFor="message">
                    Message <span className="text-[#38BDF8]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell me about your role, team requirements, or project..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-white placeholder:text-zinc-500 focus:border-[#38BDF8] focus:bg-white/[0.08] focus:outline-none transition-all resize-none text-sm font-sans"
                  />
                </div>

                <Button
                  type="submit"
                  variant="default"
                  disabled={loading}
                  className="w-full justify-center gap-2 font-sans text-sm py-3.5 rounded-full shadow-md shadow-[#38BDF8]/20 bg-[#38BDF8] hover:bg-[#0284C7] text-zinc-950 font-semibold"
                >
                  {loading ? (
                    <span>Transmitting message...</span>
                  ) : submitted ? (
                    <span className="flex items-center gap-1.5">
                      <Check className="h-4 w-4" /> Message Sent Successfully ✓
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="h-4 w-4" /> Send Message
                    </span>
                  )}
                </Button>
              </form>
            </div>
          </ScrollReveal>

        </div>
      </div>
    </div>
  );
}

export const Contact = React.memo(ContactComponent);
export default Contact;
