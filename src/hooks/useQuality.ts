import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export type QualityTier = "low" | "medium" | "high";

export interface Quality {
  tier: QualityTier;
  isMobile: boolean;
  isTouch: boolean;
  /** True when the pointer can hover — gates every hover-only affordance. */
  hasHover: boolean;
  reducedMotion: boolean;
  /** Multiplier applied to every particle count in the experience. */
  particleScale: number;
  /** Device pixel ratio clamp for the WebGL canvas. */
  dpr: [number, number];
}

const MOBILE_BREAKPOINT = 768;

function measure(): Omit<Quality, "reducedMotion"> {
  if (typeof window === "undefined") {
    return {
      tier: "medium",
      isMobile: false,
      isTouch: false,
      hasHover: true,
      particleScale: 1,
      dpr: [1, 2],
    };
  }

  const width = window.innerWidth;
  const isMobile = width < MOBILE_BREAKPOINT;
  const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

  // `deviceMemory` and `hardwareConcurrency` are advisory and often absent;
  // treat missing values as "assume mid-range" rather than "assume weak".
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;

  let tier: QualityTier = "high";
  if (memory <= 2 || cores <= 2) tier = "low";
  else if (isMobile || memory <= 4 || cores <= 4) tier = "medium";

  const particleScale = tier === "low" ? 0.35 : tier === "medium" ? 0.6 : 1;
  const dpr: [number, number] = tier === "low" ? [1, 1] : tier === "medium" ? [1, 1.5] : [1, 2];

  return { tier, isMobile, isTouch, hasHover, particleScale, dpr };
}

/**
 * Resolves the effective visual budget for this device. Reduced-motion is a
 * separate axis: it never removes content, it only calms it down.
 */
export function useQuality(): Quality {
  const reducedMotion = useReducedMotion() ?? false;
  const [metrics, setMetrics] = useState(measure);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setMetrics(measure()));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  const particleScale = reducedMotion ? metrics.particleScale * 0.3 : metrics.particleScale;

  return { ...metrics, reducedMotion, particleScale };
}
