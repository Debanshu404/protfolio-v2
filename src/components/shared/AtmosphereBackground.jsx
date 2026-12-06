import React, { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setPalette } from "@/lib/paletteController";
import { useLoaderDone } from "@/context/LoaderContext";

let cachedMatteTileUrl = null;

/**
 * Generates ONE 128x128 monochrome noise tile once per session (zero SVG filters, zero animation).
 */
export function getMatteNoiseUrl() {
  if (cachedMatteTileUrl !== null) return cachedMatteTileUrl;
  if (typeof document === "undefined") return "";
  try {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const img = g.createImageData(size, size);
    const d = img.data;
    let seed = 48271;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      // Balanced fine grain band (68..188) for a clean, light matte texture
      const v = 68 + (seed / 2147483647) * 120;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    cachedMatteTileUrl = c.toDataURL();
  } catch {
    cachedMatteTileUrl = "";
  }
  return cachedMatteTileUrl;
}

export function AtmosphereBackground() {
  const loaderDone = useLoaderDone();
  const bgRef = useRef(null);
  const lastProgressRef = useRef(-1);

  useEffect(() => {
    setPalette(0);
    const matteEl = document.getElementById("matte");
    if (matteEl && !matteEl.style.backgroundImage) {
      const tileUrl = getMatteNoiseUrl();
      if (tileUrl) {
        matteEl.style.backgroundImage = `url(${tileUrl})`;
      }
    }
  }, []);

  useEffect(() => {
    if (!loaderDone) return;

    const st = ScrollTrigger.create({
      id: "atmosphere-bg",
      trigger: document.documentElement,
      start: "top top",
      end: "max",
      refreshPriority: -2,
      onUpdate: (self) => {
        const p = self.progress;
        if (Math.abs(p - lastProgressRef.current) >= 0.002) {
          lastProgressRef.current = p;
          setPalette(p);
        }
      },
    });

    return () => {
      st.kill();
    };
  }, [loaderDone]);

  return (
    <>
      <div ref={bgRef} className="bg" aria-hidden="true" />
      <div className="bg-grid" aria-hidden="true" />
    </>
  );
}

export default AtmosphereBackground;
