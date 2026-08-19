import { useCallback, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { useQuality } from "@/hooks/useQuality";

const BLUES = ["#e0f2fe", "#38bdf8", "#7dd3fc", "#2563eb", "#93c5fd"];
const SILVERS = ["#ffffff", "#c7d2e4", "#e2e8f0"];

/**
 * Confetti, kept on the same blue palette as everything else.
 *
 * `canvas-confetti` rather than a hand-rolled system because the fireworks
 * already own the bespoke canvas — running two custom particle engines to do
 * one job would be the wrong trade. Counts scale with the device tier and
 * every burst is finite: `reset()` on unmount guarantees nothing survives into
 * the letter.
 */
export function useConfetti() {
  const quality = useQuality();
  const scaleRef = useRef(quality.particleScale);
  scaleRef.current = quality.particleScale;
  const enabled = !quality.reducedMotion;

  useEffect(
    () => () => {
      confetti.reset();
    },
    [],
  );

  const count = useCallback((base: number) => Math.max(8, Math.round(base * scaleRef.current)), []);

  /** The wide opening burst from both lower corners. */
  const cannons = useCallback(() => {
    if (!enabled) return;
    confetti({
      particleCount: count(110),
      angle: 62,
      spread: 58,
      startVelocity: 52,
      origin: { x: 0, y: 0.9 },
      colors: BLUES,
      scalar: 1.05,
      ticks: 180,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: count(110),
      angle: 118,
      spread: 58,
      startVelocity: 52,
      origin: { x: 1, y: 0.9 },
      colors: [...BLUES, ...SILVERS],
      scalar: 1.05,
      ticks: 180,
      disableForReducedMotion: true,
    });
  }, [count, enabled]);

  /** A ring of silver stars around the headline. */
  const stars = useCallback(() => {
    if (!enabled) return;
    confetti({
      particleCount: count(34),
      spread: 360,
      startVelocity: 26,
      origin: { x: 0.5, y: 0.42 },
      shapes: ["star"],
      colors: SILVERS,
      scalar: 1.15,
      gravity: 0.55,
      ticks: 160,
      disableForReducedMotion: true,
    });
  }, [count, enabled]);

  /** Slow drift from the top, used to let the scene decay gracefully. */
  const drift = useCallback(
    (durationMs: number) => {
      if (!enabled) return () => undefined;
      const end = performance.now() + durationMs;
      let raf = 0;

      const tick = () => {
        confetti({
          particleCount: Math.max(1, Math.round(2 * scaleRef.current)),
          angle: 270,
          spread: 46,
          startVelocity: 8,
          origin: { x: Math.random(), y: -0.08 },
          colors: [...BLUES, ...SILVERS],
          gravity: 0.36,
          scalar: 0.7,
          ticks: 220,
          drift: Math.random() * 0.5 - 0.25,
          disableForReducedMotion: true,
        });
        if (performance.now() < end) raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    },
    [enabled],
  );

  return { cannons, stars, drift, reset: confetti.reset };
}
