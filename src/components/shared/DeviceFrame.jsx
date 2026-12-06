import React from "react";
import { Lock, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export function DeviceFrame({
  children,
  url = "https://project-preview.internal",
  title = "Project Preview",
  className,
  aspectRatio = "aspect-video",
  onClickUrl,
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-card hover:shadow-card-hover transition-all duration-300",
        className
      )}
    >
      {/* Browser Chrome Header */}
      <div
        className="flex h-10 items-center justify-between border-b border-black/[0.06] dark:border-white/10 bg-[#F8F8F6] dark:bg-zinc-900/90 px-4 select-none"
      >
        {/* Window controls */}
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-400 opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="h-2.5 w-2.5 rounded-full bg-amber-400 opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-70 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* URL Bar */}
        <div
          className="mx-2 flex max-w-[280px] flex-1 items-center justify-center gap-1.5 rounded-full border border-black/[0.06] dark:border-white/10 bg-white dark:bg-black/40 px-3 py-1 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 shadow-sm"
        >
          <Lock className="h-3 w-3 text-[#38BDF8] flex-shrink-0" />
          <span className="truncate">
            {(url || "github.com/Debanshu404").replace(/^https?:\/\//, "")}
          </span>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2 text-zinc-400">
          {onClickUrl && (
            <a
              href={onClickUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#38BDF8] transition-colors"
              title={`Open ${title || "project"} live site`}
              aria-label={`Open ${title || "project"} live site`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Frame Screen / Body with inner parallax support */}
      <div
        data-parallax-inner="0.1"
        className={cn("relative w-full overflow-hidden bg-[#FAFAF8] dark:bg-zinc-950", aspectRatio)}
      >
        {children}
      </div>
    </div>
  );
}

export default DeviceFrame;
