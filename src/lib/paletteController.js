import gsap from "gsap";

/**
 * Unified Section Background Color Journey:
 * Gradually transitions across the Winterwoods palette from top to bottom:
 * 0.00: #212129 (Dark winter night base - Hero)
 * 0.22: #323949 (Deep slate navy - Showcase)
 * 0.48: #3d3e51 (Cool indigo slate - About & Architecture Matrix)
 * 0.72: #40445a (Twilight slate - Experience & Selected Work)
 * 1.00: #4c5265 (Muted silver slate - Contact & Footer)
 *
 * Text: #F4F5F9 primary, #9499AB muted (WCAG AAA verified)
 * Accent: #38BDF8 (Arctic cyan)
 */
export const COLOR_STOPS = [
  { p: 0.00, color: "#1d1f28" },
  { p: 0.18, color: "#272c3a" },
  { p: 0.36, color: "#2e3344" },
  { p: 0.58, color: "#232735" },
  { p: 0.78, color: "#161822" },
  { p: 0.90, color: "#0c0d13" },
  { p: 1.00, color: "#151720" },
];

let cachedBgEl = null;
let lastColor = "";

/**
 * High-performance background color interpolation:
 * Updates the isolated GPU-composited .bg layer directly, eliminating whole-document
 * style invalidations and layout recalcs that occur when touching :root custom properties.
 */
export function setPalette(p) {
  const clamped = Math.max(0, Math.min(1, p));

  let lower = COLOR_STOPS[0];
  let upper = COLOR_STOPS[COLOR_STOPS.length - 1];

  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    if (clamped >= COLOR_STOPS[i].p && clamped <= COLOR_STOPS[i + 1].p) {
      lower = COLOR_STOPS[i];
      upper = COLOR_STOPS[i + 1];
      break;
    }
  }

  const range = upper.p - lower.p;
  const t = range > 0 ? (clamped - lower.p) / range : 0;
  const smoothedT = 0.5 - 0.5 * Math.cos(t * Math.PI);
  const interpolatedColor = gsap.utils.interpolate(lower.color, upper.color, smoothedT);

  if (interpolatedColor === lastColor) return interpolatedColor;
  lastColor = interpolatedColor;

  if (typeof document !== "undefined") {
    if (!cachedBgEl) {
      cachedBgEl = document.querySelector(".bg");
    }
    if (cachedBgEl) {
      cachedBgEl.style.backgroundColor = interpolatedColor;
    }
  }

  return interpolatedColor;
}

export default setPalette;
