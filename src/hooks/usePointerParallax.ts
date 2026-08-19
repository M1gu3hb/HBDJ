import { useEffect } from "react";
import { useMotionValue, useSpring, type MotionValue } from "framer-motion";

interface Parallax {
  /** −1 → 1, relative to viewport centre. */
  x: MotionValue<number>;
  y: MotionValue<number>;
}

/**
 * Viewport-level pointer parallax, spring-smoothed.
 *
 * Touch movement feeds the same values as the mouse, so mobile gets the effect
 * without DeviceOrientation permissions. Disabled entirely under reduced
 * motion — the springs simply stay at rest.
 */
export function usePointerParallax(enabled = true): Parallax {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 60, damping: 22, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 60, damping: 22, mass: 0.6 });

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    let frame = 0;
    const update = (clientX: number, clientY: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        rawX.set((clientX / window.innerWidth) * 2 - 1);
        rawY.set((clientY / window.innerHeight) * 2 - 1);
      });
    };

    const onMouse = (event: MouseEvent) => update(event.clientX, event.clientY);
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) update(touch.clientX, touch.clientY);
    };
    const onLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchend", onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchend", onLeave);
    };
  }, [enabled, rawX, rawY]);

  return { x, y };
}

/**
 * Browsers refuse `vibrate()` until the page has seen a genuine user gesture,
 * and log an error every time it is called before then. Tracking the first
 * real interaction keeps haptics silent rather than noisy.
 */
let hasUserGesture = false;

if (typeof window !== "undefined") {
  const mark = () => {
    hasUserGesture = true;
    window.removeEventListener("pointerdown", mark);
    window.removeEventListener("keydown", mark);
  };
  window.addEventListener("pointerdown", mark, { once: true, passive: true });
  window.addEventListener("keydown", mark, { once: true });
}

/** Very short vibration where supported. Pure enhancement, never required. */
export function haptic(pattern: number | number[] = 12) {
  if (!hasUserGesture) return;
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* Some browsers expose the API but reject it — nothing to recover. */
  }
}
