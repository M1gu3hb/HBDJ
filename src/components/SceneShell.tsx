import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  children: ReactNode;
  /** Extra classes for the inner content column. */
  className?: string;
  /** Scenes that own the full frame (cake, memories) opt out of the column. */
  bare?: boolean;
}

/**
 * Consistent enter/exit choreography for every scene.
 *
 * Scenes arrive from slightly below with a touch of blur and leave upward —
 * the story always moves in one direction, which is what makes the sequence
 * feel like a single take rather than nine separate pages.
 */
export function SceneShell({ children, className = "", bare = false }: Props) {
  const { reducedMotion } = useQuality();

  /**
   * Only animatable properties belong in these variants.
   *
   * `pointerEvents` was here once, to make the departing scene inert during its
   * exit. It cannot be animated, so Framer Motion never reported the exit as
   * finished, `AnimatePresence mode="wait"` never mounted the next scene, and
   * the whole story froze on whatever was on screen. Guarding against a
   * double-tap is the store's job (`ADVANCE_LOCK_MS`), not the animation's.
   */
  const variants = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, y: 26, filter: "blur(14px)", scale: 0.985 },
        animate: { opacity: 1, y: 0, filter: "blur(0px)", scale: 1 },
        exit: { opacity: 0, y: -22, filter: "blur(12px)", scale: 1.012 },
      };

  return (
    <motion.section
      // Bare scenes own their whole frame — the cake's canvas and the
      // constellation both need the real viewport, not one inset by the
      // shell's gutter, and they apply their own safe-area padding inside.
      className={bare ? "scene-layer scene-layer--bare" : "scene-layer"}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{
        duration: reducedMotion ? 0.3 : 0.85,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {bare ? (
        children
      ) : (
        <div
          className={`relative flex w-full max-w-[min(46rem,92vw)] flex-col items-center ${className}`}
        >
          {children}
        </div>
      )}
    </motion.section>
  );
}
