import React, { useEffect, useRef } from "react";

export const CURSOR_DOT_SIZE = 9;
export const CURSOR_RING_SIZE = 68;

export function ShowcaseCursor({ containerRef }) {
  const cursorRef = useRef(null);
  const isTouch =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    if (isTouch) return;
    const container = containerRef?.current;
    const cursor = cursorRef.current;
    if (!container || !cursor) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let animId = null;
    let lastTime = performance.now();
    let isHovering = false;
    let isInside = false;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const alpha = 1 - Math.exp(-dt * 14);
      currentX += (targetX - currentX) * alpha;
      currentY += (targetY - currentY) * alpha;

      cursor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      const settled = Math.abs(targetX - currentX) < 0.2 && Math.abs(targetY - currentY) < 0.2;
      if (isInside && !document.hidden && !settled) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };

    const scheduleTick = () => {
      if (!animId && isInside && !document.hidden) {
        lastTime = performance.now();
        animId = requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isInside) {
        isInside = true;
        cursor.dataset.visible = "1";
        currentX = targetX;
        currentY = targetY;
      }

      const nextHover = Boolean(e.target?.closest?.("[data-cursor-view]"));
      if (nextHover !== isHovering) {
        isHovering = nextHover;
        cursor.dataset.hover = nextHover ? "1" : "0";
      }

      scheduleTick();
    };

    const handleMouseEnter = (e) => {
      isInside = true;
      targetX = e.clientX;
      targetY = e.clientY;
      currentX = targetX;
      currentY = targetY;
      cursor.dataset.visible = "1";
      cursor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      scheduleTick();
    };

    const handleMouseLeave = () => {
      isInside = false;
      isHovering = false;
      cursor.dataset.visible = "0";
      cursor.dataset.hover = "0";
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    container.addEventListener("mousemove", handleMouseMove, { passive: true });
    container.addEventListener("mouseenter", handleMouseEnter, { passive: true });
    container.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseenter", handleMouseEnter);
      container.removeEventListener("mouseleave", handleMouseLeave);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [containerRef, isTouch]);

  if (isTouch) return null;

  return (
    <div
      ref={cursorRef}
      data-visible="0"
      data-hover="0"
      className="sc-cursor flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <div className="sc-cursor-dot" />
      <div className="sc-cursor-ring">
        <span className="font-mono text-[9px] font-bold text-[#38BDF8] tracking-widest uppercase">
          VIEW
        </span>
      </div>
    </div>
  );
}

export default ShowcaseCursor;
