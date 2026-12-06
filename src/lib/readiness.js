/**
 * Real browser readiness check anchored to navigation start (performance.now())
 * with both a minimum display floor and a hard timeout ceiling so the loader
 * never hangs past ~3.4s total even on Slow 4G + 4x CPU throttling.
 */
export function whenReady({
  min = 900,
  max = 3000,
  fonts = ["1em Anton", '1em "Cormorant Garamond"'],
  images = [],
} = {}) {
  const mountTime = typeof performance !== "undefined" ? performance.now() : 0;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const loadPromise =
    typeof document === "undefined" || document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => {
          window.addEventListener("load", resolve, { once: true });
        });

  const fontsReadyPromise =
    typeof document !== "undefined" && document.fonts
      ? Promise.all([
          document.fonts.ready.catch(() => {}),
          ...fonts.map((fontSpec) =>
            Promise.resolve(document.fonts.load(fontSpec)).catch(() => {})
          ),
        ])
      : Promise.resolve();

  const imagesReadyPromise = Promise.all(
    images.map(
      (src) =>
        new Promise((resolve) => {
          if (typeof Image === "undefined") {
            resolve();
            return;
          }
          const img = new Image();
          let settled = false;
          const finishImg = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          img.onload = finishImg;
          img.onerror = finishImg;
          img.src = src;
          if (typeof img.decode === "function") {
            img.decode().then(finishImg).catch(finishImg);
          }
        })
    )
  );

  const readyPromise = Promise.all([loadPromise, fontsReadyPromise, imagesReadyPromise]);
  const remainingMax =
    typeof performance !== "undefined" ? Math.max(0, max - mountTime) : max;

  return Promise.race([readyPromise, wait(remainingMax)]).then(() => {
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    const minWait = Math.max(0, min - now);
    return minWait > 0 ? wait(minWait) : undefined;
  });
}

export default whenReady;
