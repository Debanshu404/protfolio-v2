/**
 * Centralized Animation Tokens & Variants
 * 
 * Target Behavior:
 * - Enter Easing: cubic-bezier(0.22, 1, 0.36, 1) / [0.22, 1, 0.36, 1]
 * - Enter Durations: 0.65s - 0.85s
 * - Soft Stagger: 60ms - 100ms
 * - Enter Y Offset: 16px - 28px (Desktop), halved under 768px
 * - Viewport: once: true, margin: "-10% 0px"
 * - Scrubbed effects: weighted scrub (0.8 - 1.0)
 */

export const prefersReducedMotion =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

export const isMobileViewport = () =>
  typeof window !== "undefined" && window.innerWidth < 768;

export const motionTokens = {
  ease: [0.22, 1, 0.36, 1],
  easeGsap: "cubic-bezier(0.22, 1, 0.36, 1)",
  duration: 0.38,
  stagger: 0.03,
  yOffset: (isMobile = false) => (isMobile ? 8 : 14),
  scrubWeighted: 0.8,
  viewport: { once: true, margin: "0px 0px -2% 0px" },
};

export const fadeInUp = {
  hidden: {
    opacity: 0,
    y: prefersReducedMotion ? 0 : 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: prefersReducedMotion ? 0.01 : 0.38,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: prefersReducedMotion ? 0.01 : 0.35,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const staggerContainer = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: prefersReducedMotion ? 0 : staggerChildren,
      delayChildren,
    },
  },
});

export const scaleUp = {
  hidden: {
    opacity: 0,
    scale: prefersReducedMotion ? 1 : 0.96,
    y: prefersReducedMotion ? 0 : 16,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: prefersReducedMotion ? 0.01 : 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default motionTokens;
