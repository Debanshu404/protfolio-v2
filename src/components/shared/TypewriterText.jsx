import React from "react";
import { useTypewriter } from "@/hooks/useTypewriter";
import { cn } from "@/lib/utils";

export function TypewriterText({
  words = [
    "Full Stack Developer",
    "MERN Stack Specialist",
    "Frontend Intern @ Torq Designs",
    "B.Tech CSE, 3rd Year @ ABIT",
  ],
  className,
  colorClass = "text-[#38BDF8]",
}) {
  const { text, isDeleting } = useTypewriter({
    words,
    typingSpeed: 60,
    deletingSpeed: 30,
    pauseDuration: 1800,
  });

  return (
    <span className={cn("inline-flex items-center font-mono tracking-tight", colorClass, className)}>
      <span>{text}</span>
      <span
        className={cn(
          "ml-1 inline-block h-[1.1em] w-[2px] bg-current align-middle",
          isDeleting ? "opacity-100" : "animate-pulse"
        )}
        aria-hidden="true"
      />
    </span>
  );
}
