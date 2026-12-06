/**
 * Centralized Section Transition Configuration
 * 
 * Tune entrance/exit distances, durations, staggers, and easing
 * in one place. All values adapt for mobile and prefers-reduced-motion.
 */

export const transitionConfig = {
  // Entrance Animation
  entrance: {
    distanceDesktop: 32,          // Vertical rise in pixels (Desktop)
    distanceMobile: 16,           // Vertical rise in pixels (Mobile < 768px)
    durationDesktop: 0.75,        // Duration in seconds (Desktop)
    durationMobile: 0.4,          // Duration in seconds (Mobile < 768px)
    ease: "power2.out",           // Soft deceleration ease
    threshold: "top 82%",         // Triggers when roughly 18% of section enters viewport
    once: true,                   // Animate once; never replay on scroll back
  },

  // Stagger for Key Child Elements (headings, key blocks, cards only)
  stagger: {
    delay: 0.08,                  // 80ms stagger between child items
    childSelector: "[data-stagger], .section-heading, .stagger-child",
  },

  // Exit / Overlap Animation (Driven by scroll progress)
  exit: {
    scaleDesktop: 0.985,          // Subtle recession scale (Desktop only)
    scaleMobile: 1.0,             // Disabled on mobile for performance
    opacityDesktop: 0.75,         // Soft recession opacity (never hides content)
    opacityMobile: 0.85,          // Mobile opacity
    start: "bottom 30%",          // Starts when section is 70% scrolled past
    end: "bottom top",            // Finishes as section leaves top of viewport
    scrub: 0.5,                   // Weighted GSAP scrub
  },

  // Section Connector Line (1px hairline divider)
  connector: {
    color: "rgba(76, 82, 101, 0.3)", // Charcoal border token from theme
    height: 1,                       // 1px hairline
    duration: 0.65,                  // ScaleX draw duration
    ease: "power2.out",              // Smooth reveal
  },

  // Decorative Parallax (At most 5-10% offset, large images/backgrounds only; text NEVER parallaxes)
  parallax: {
    maxOffset: 0.08,
    mobileDisabled: true,
  },
};

/**
 * Helper to check reduced motion preference
 */
export function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Helper to check if current viewport is mobile
 */
export function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

export default transitionConfig;

