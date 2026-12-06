import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github, Filter, Sparkles } from "lucide-react";
import { DeviceFrame } from "@/components/shared/DeviceFrame";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { projects, freelanceCallouts } from "@/data/projects";

export function WorkTree() {
  const [activeTag, setActiveTag] = useState("all");

  const filterOptions = [
    { id: "all", label: `All Projects (${projects.length})` },
    { id: "mern", label: "MERN Stack" },
    { id: "frontend", label: "Frontend & UI" },
    { id: "freelance", label: "Freelance & Client" },
  ];

  const filteredProjects =
    activeTag === "all"
      ? projects
      : projects.filter((p) => p.category === activeTag);

  return (
    <div className="pt-28 pb-24 bg-[#FAFAF8] dark:bg-[#0E0E10] text-[#111111] dark:text-[#F4F4F5] min-h-screen transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Breadcrumb / Back */}
        <ScrollReveal className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>cd ../home</span>
          </Link>
        </ScrollReveal>

        {/* Page Header */}
        <ScrollReveal className="mb-10">
          <div className="flex items-center gap-2 font-mono text-xs text-[#38BDF8] mb-2 font-medium">
            <span>02 // FULL_WORK_TREE</span>
            <span className="h-px w-12 bg-[#38BDF8]/30" />
          </div>
          <h1 className="editorial-headline text-3xl sm:text-5xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
            Project Directory & Archive
            <span className="block text-zinc-400 dark:text-zinc-500 font-normal text-xl sm:text-3xl mt-1">
              Production platforms, prototypes & client deliverables
            </span>
          </h1>
        </ScrollReveal>

        {/* Filter Pills */}
        <ScrollReveal delay={0.1} className="mb-10">
          <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
            <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-400 dark:text-zinc-500 mr-2">
              <Filter className="h-3.5 w-3.5" />
              <span>filter_by:</span>
            </div>
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setActiveTag(opt.id)}
                className={`rounded-full px-4 py-1.5 font-sans text-xs font-medium transition-all ${
                  activeTag === opt.id
                    ? "bg-[#141416] dark:bg-white text-white dark:text-black shadow-sm"
                    : "bg-white dark:bg-zinc-900/90 text-zinc-600 dark:text-zinc-400 border border-black/[0.08] dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 hover:text-black dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Projects Grid (11 Projects) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, idx) => (
            <ScrollReveal key={project.id} delay={idx * 0.04}>
              <div className="editorial-card h-full flex flex-col justify-between overflow-hidden bg-white dark:bg-zinc-900/90 border border-black/[0.08] dark:border-white/10">
                <div>
                  {/* Top Preview Frame */}
                  <DeviceFrame
                    url={project.previewUrl}
                    title={project.title}
                    aspectRatio="aspect-video"
                    onClickUrl={project.liveUrl}
                    theme="light"
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      width="800"
                      height="500"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </DeviceFrame>

                  {/* Card Body */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="orange" className="text-[10px] uppercase">
                        {project.categoryLabel}
                      </Badge>
                      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                        {project.metrics?.[0]?.value || "Production"}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-black dark:text-white">
                      {project.title}
                    </h3>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Tech tags */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded px-2 py-0.5 font-sans text-[11px] bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/10 text-zinc-700 dark:text-zinc-300 font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.tags.length > 3 && (
                        <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 self-center">
                          +{project.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action Links */}
                <div className="p-5 pt-0 flex items-center justify-between border-t border-black/[0.04] dark:border-white/[0.06] pt-3 font-sans text-xs">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline font-semibold"
                    >
                      <span>Live Preview</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                      GitHub Only
                    </span>
                  )}

                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>{project.liveUrl ? "Repo" : "View Repository"}</span>
                  </a>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Freelance & Side Projects Section */}
        <ScrollReveal delay={0.2} className="mt-20">
          <div className="rounded-3xl border border-black/[0.08] dark:border-white/10 bg-[#F4F4F0] dark:bg-zinc-900/60 p-8 sm:p-10">
            <div className="flex items-center gap-2 font-mono text-xs text-[#38BDF8] mb-2 font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SPECIALIZED SERVICES</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-black dark:text-white mb-6">
              Engineering Commitments & Client Services
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {freelanceCallouts.map((service, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-zinc-900/90 p-6 space-y-2.5 shadow-sm"
                >
                  <span className="inline-block px-3 py-1 rounded-full font-mono text-[10px] font-semibold bg-[#38BDF8]/10 text-[#38BDF8]">
                    {service.metric}
                  </span>
                  <h3 className="font-display text-base font-bold text-black dark:text-white">
                    {service.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 font-sans leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

      </div>
    </div>
  );
}

export default WorkTree;
