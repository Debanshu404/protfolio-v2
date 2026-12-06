/**
 * Centralized Parallax & Motion Configuration
 * 
 * Tune the entire website's parallax feel, speeds, travel limits,
 * and mobile responsiveness from this single file.
 */

export const parallaxConfig = {
  // Motion budget: all speeds strictly between -0.1 and 0.25
  speeds: {
    bgSlow: 0.06,      // Background glows, watermarks, atmosphere
    heading: 0.05,     // Headings (subtle offset against body text)
    card: 0.08,        // Content cards, bento cells
    innerImage: 0.10,  // Images inside overflow-hidden device frames
    fgDrift: -0.07,    // Floating decorative items, badges, pill indicators
  },

  // Maximum travel in pixels (prevents layout disruption)
  maxTravel: 80,

  // GSAP ScrollTrigger scrub lag (1 = ultra-smooth responsive tracking)
  scrub: 1,

  // Mobile speed multiplier (< 768px)
  mobileMultiplier: 0.45,

  // Section background color interpolation map (WCAG AA compliant dark tones)
  sectionColors: {
    hero: "#0E0E10",
    showcase: "#121118",
    about: "#14131C",
    stack: "#111017",
    experience: "#13121B",
    featuredWork: "#111018",
    contact: "#0E0E10",
  },
};

/**
 * Checks if the user prefers reduced motion
 */
export function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default parallaxConfig;
