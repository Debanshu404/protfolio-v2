/**
 * Cloud Sprites Generator (Canvas-drawn data URLs)
 * Zero external images, zero blur filters.
 * Scaled to 0.6x on desktop (360x144) and 0.4x on mobile (240x96) for instant decode & light GPU memory.
 */

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function generateCloudSprite({
  w = 360,
  h = 144,
  puffs = 16,
  rgb = "215,228,245",
  alpha = 0.55,
  seed = 1,
} = {}) {
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const r = rng(seed);
  const pad = Math.round(h * 0.12);

  for (let i = 0; i < puffs; i++) {
    const t = i / Math.max(1, puffs - 1);
    const bump = Math.sin(t * Math.PI);
    const cx = w * (0.24 + 0.52 * t) + (r() - 0.5) * w * 0.08;
    const cy = h * 0.52 - bump * h * 0.12 * (0.6 + 0.4 * r()) + (r() - 0.5) * h * 0.08;

    const maxSafeRad = Math.min(cx - pad, w - pad - cx, cy - pad, h - pad - cy);
    const targetRad = h * (0.16 + 0.17 * r()) * (0.55 + 0.55 * bump);
    const rad = Math.max(10, Math.min(targetRad, maxSafeRad));

    const puffAlpha = alpha * (0.4 + 0.6 * bump) * (0.7 + 0.3 * r());
    const gr = g.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
    gr.addColorStop(0, `rgba(${rgb},${puffAlpha})`);
    gr.addColorStop(0.35, `rgba(${rgb},${puffAlpha * 0.72})`);
    gr.addColorStop(0.7, `rgba(${rgb},${puffAlpha * 0.28})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);

    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fill();
  }

  const highlightCount = Math.round(puffs * 0.45);
  for (let j = 0; j < highlightCount; j++) {
    const t = (j + 0.5) / Math.max(1, highlightCount);
    const bump = Math.sin(t * Math.PI);
    const cx = w * (0.28 + 0.44 * t) + (r() - 0.5) * w * 0.06;
    const cy = h * 0.42 - bump * h * 0.09 + (r() - 0.5) * h * 0.05;

    const maxSafeRad = Math.min(cx - pad, w - pad - cx, cy - pad, h - pad - cy);
    const rad = Math.max(8, Math.min(h * (0.12 + 0.14 * r()) * (0.6 + 0.4 * bump), maxSafeRad));
    const hAlpha = alpha * 0.34 * bump;

    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    gr.addColorStop(0, `rgba(240,248,255,${hAlpha})`);
    gr.addColorStop(0.5, `rgba(225,238,255,${hAlpha * 0.38})`);
    gr.addColorStop(1, `rgba(200,225,255,0)`);

    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fill();
  }

  // Dual-axis feather edge mask guarantees 0 alpha around edges
  g.globalCompositeOperation = "destination-in";
  const maskX = g.createLinearGradient(0, 0, w, 0);
  maskX.addColorStop(0, "rgba(0,0,0,0)");
  maskX.addColorStop(0.16, "rgba(0,0,0,1)");
  maskX.addColorStop(0.84, "rgba(0,0,0,1)");
  maskX.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = maskX;
  g.fillRect(0, 0, w, h);

  const maskY = g.createLinearGradient(0, 0, 0, h);
  maskY.addColorStop(0, "rgba(0,0,0,0)");
  maskY.addColorStop(0.18, "rgba(0,0,0,1)");
  maskY.addColorStop(0.82, "rgba(0,0,0,1)");
  maskY.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = maskY;
  g.fillRect(0, 0, w, h);

  g.globalCompositeOperation = "source-over";
  return c.toDataURL("image/webp", 0.85);
}

let cachedDesktop = null;
let cachedMobile = null;

export function getCloudSprites() {
  if (typeof document === "undefined" || typeof window === "undefined") return [];
  const isMobile = window.innerWidth < 768;
  if (isMobile) {
    if (!cachedMobile) {
      cachedMobile = [1, 2, 3].map((s) =>
        generateCloudSprite({ w: 200, h: 80, puffs: 10 + s * 2, seed: s * 11 })
      );
    }
    return cachedMobile;
  }
  if (!cachedDesktop) {
    cachedDesktop = [1, 2, 3].map((s) =>
      generateCloudSprite({ w: 300, h: 120, puffs: 14 + s * 2, seed: s * 11 })
    );
  }
  return cachedDesktop;
}
