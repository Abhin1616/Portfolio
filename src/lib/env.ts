export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer =
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const wideScreen = () => window.innerWidth >= 900;

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// WebGL effects run only with a mouse, no reduced-motion preference and a working GPU context.
export const useWebglEffects = () => finePointer && !reducedMotion && webglAvailable();
