import React, { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motionVariants";

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion || shown) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px" }
    );
    io.observe(el);

    // Hard safety reveal after 4s so content never stays hidden on fast scroll/deep links
    const safety = setTimeout(() => setShown(true), 4000);

    return () => {
      clearTimeout(safety);
      io.disconnect();
    };
  }, [shown]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translate3d(0, 0, 0)" : "translate3d(0, 18px, 0)",
        transition: `opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

export default ScrollReveal;
