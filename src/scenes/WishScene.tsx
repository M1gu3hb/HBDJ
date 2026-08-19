import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";

const { copy } = experienceConfig;

/** How long each line sits on screen before the next one replaces it. */
const HOLD_MS = 2900;
const GAP_MS = 700;

/**
 * The quietest screen in the experience.
 *
 * Everything recedes here — the ambient light drops, the particles thin out
 * and the music ducks — so that two short lines can land with nothing else
 * competing for attention. This scene exists to create the pause that makes
 * the cake feel like an arrival.
 */
export function WishScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { reducedMotion } = useQuality();
  const { after } = useTimers();
  const [line, setLine] = useState(0);

  useEffect(() => {
    const hold = reducedMotion ? 1500 : HOLD_MS;
    const gap = reducedMotion ? 250 : GAP_MS;

    copy.wishLines.forEach((_, index) => {
      if (index === 0) return;
      after(index * (hold + gap), () => setLine(index));
    });

    after(copy.wishLines.length * (hold + gap), nextScene);
  }, [after, nextScene, reducedMotion]);

  return (
    <SceneShell>
      <AnimatePresence mode="wait">
        <motion.p
          key={line}
          className="text-balance text-[length:var(--text-xl)] font-extralight leading-[1.3] tracking-[-0.015em] text-[var(--ice)]"
          initial={{ opacity: 0, y: reducedMotion ? 0 : 22, filter: "blur(14px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reducedMotion ? 0 : -16, filter: "blur(14px)" }}
          transition={{ duration: reducedMotion ? 0.3 : 1.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {copy.wishLines[line]}
        </motion.p>
      </AnimatePresence>
    </SceneShell>
  );
}
