/**
 * Adaptive Lite Mode
 * Detects hardware/network constraints at startup and monitors active frame cadence
 * post-loader so lower-end phones or overloaded laptops smoothly switch to light visuals.
 * Supports explicit URL overrides: ?lite=1 or ?lite=0.
 */

let initialized = false;
let forcedOverride = null; // null | true | false
let liteActive = false;

function parseLiteQuery() {
  if (typeof window === "undefined") return null;
  try {
    const val = new URLSearchParams(window.location.search).get("lite");
    if (val === "1" || val === "true") return true;
    if (val === "0" || val === "false") return false;
  } catch {
    // Ignore malformed URLs
  }
  return null;
}

export function isExplicitLite() {
  return forcedOverride === true;
}

export function detectHardwareConstrained() {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  // Reserve automatic lite mode strictly for Save-Data or extreme memory limits (<2GB)
  // so high-DPR phones receive the full atmospheric cloud layers & visuals.
  const mem = navigator.deviceMemory;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const lowMem = typeof mem === "number" && mem <= 1;
  return lowMem || saveData;
}

function applyLiteDom(enabled) {
  liteActive = Boolean(enabled);
  if (typeof document !== "undefined") {
    if (liteActive) {
      document.documentElement.dataset.lite = "1";
    } else {
      delete document.documentElement.dataset.lite;
    }
  }
}

export function initLiteMode() {
  if (initialized) return liteActive;
  initialized = true;
  forcedOverride = parseLiteQuery();
  if (forcedOverride !== null) {
    applyLiteDom(forcedOverride);
  } else {
    applyLiteDom(detectHardwareConstrained());
  }
  return liteActive;
}

export function isLiteMode() {
  if (!initialized) initLiteMode();
  return liteActive;
}

export function triggerLiteMode(reason = "runtime") {
  if (forcedOverride === false || liteActive) return false;
  applyLiteDom(true);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("lite", { detail: { reason } }));
  }
  return true;
}

/**
 * Monitors active GSAP ticker cadence after loaderDone.
 * Never flips back to full mode once downgraded for the session.
 */
export function startFpsMonitor(gsapInstance) {
  initLiteMode();
  if (forcedOverride === false || liteActive || !gsapInstance?.ticker) {
    return () => {};
  }

  let warmSamples = [];
  let warmDone = false;
  let dropWindowStart = null;
  let dropFrameDeltas = [];
  let stopped = false;

  const onTick = (_, deltaMs) => {
    if (stopped || document.hidden || liteActive) return;
    const dt = Math.min(250, Math.max(4, Number(deltaMs) || 16.67));

    // 1. Initial 60-frame startup probe
    if (!warmDone) {
      warmSamples.push(dt);
      if (warmSamples.length >= 60) {
        warmDone = true;
        const avgDelta = warmSamples.reduce((a, b) => a + b, 0) / warmSamples.length;
        warmSamples = [];
        if (1000 / avgDelta < 40) {
          stopped = true;
          gsapInstance.ticker.remove(onTick);
          triggerLiteMode("startup-low-fps");
          return;
        }
      }
    }

    // 2. Sustained runtime drop (<30fps averaged over >=2s active ticking)
    const now = performance.now();
    if (dt > 33.33) {
      if (dropWindowStart === null) {
        dropWindowStart = now;
        dropFrameDeltas = [dt];
      } else {
        dropFrameDeltas.push(dt);
        if (now - dropWindowStart >= 2000 && dropFrameDeltas.length >= 15) {
          const avgDelta = dropFrameDeltas.reduce((a, b) => a + b, 0) / dropFrameDeltas.length;
          if (1000 / avgDelta < 30) {
            stopped = true;
            gsapInstance.ticker.remove(onTick);
            triggerLiteMode("sustained-drop");
          } else {
            dropWindowStart = null;
            dropFrameDeltas = [];
          }
        }
      }
    } else if (dropWindowStart !== null && now - dropWindowStart > 2600) {
      dropWindowStart = null;
      dropFrameDeltas = [];
    }
  };

  gsapInstance.ticker.add(onTick);
  return () => {
    stopped = true;
    gsapInstance.ticker.remove(onTick);
  };
}

