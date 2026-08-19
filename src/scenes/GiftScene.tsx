import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { Gift3D } from "@/components/Gift3D";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { haptic } from "@/hooks/usePointerParallax";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";

const { copy } = experienceConfig;
const FINAL_STAGE = 3;

/**
 * The gift answers back three times before it opens.
 *
 * Three ordinary presses — not a platform "triple tap" gesture — each with a
 * different physical response, so the box feels like an object that is being
 * persuaded rather than a button with a counter behind it.
 */
export function GiftScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { play } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();

  const [stage, setStage] = useState(0);
  const [leadVisible, setLeadVisible] = useState(false);
  const [sparks, setSparks] = useState(0);

  useEffect(() => {
    after(500, () => setLeadVisible(true));
  }, [after]);

  const press = useCallback(() => {
    setStage((current) => {
      if (current >= FINAL_STAGE) return current;
      const next = current + 1;

      if (next === 1) {
        play("tap");
        haptic(10);
      } else if (next === 2) {
        play("whoosh");
        haptic([10, 40, 14]);
        setSparks((n) => n + 1);
      } else {
        play("swell");
        haptic([18, 60, 28]);
      }

      return next;
    });
  }, [play]);

  const handleOpened = useCallback(() => {
    // The light swallows the screen, then hands over to the wish.
    after(reducedMotion ? 200 : 520, nextScene);
  }, [after, nextScene, reducedMotion]);

  const hintForStage = stage === 0 ? copy.giftHint : stage === 1 ? "Otra vez" : "Una más";

  return (
    <SceneShell className="gap-[var(--stack-md)]">
      <AnimatePresence>
        {leadVisible && stage < FINAL_STAGE && (
          <motion.p
            className="text-balance text-[length:var(--text-lg)] font-light text-[rgb(var(--rgb-ice)/0.8)]"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 14, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(8px)" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {copy.giftLead}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.72, y: reducedMotion ? 0 : 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.3, delay: 0.75, ease: [0.34, 1.4, 0.64, 1] }}
      >
        <Gift3D
          stage={stage}
          onPress={press}
          onOpened={handleOpened}
          label={
            stage >= FINAL_STAGE
              ? "Abriendo el regalo"
              : `Regalo. Tócalo para abrirlo. Paso ${stage + 1} de ${FINAL_STAGE}`
          }
        />
      </motion.div>

      {/* Particle puff on the second press. */}
      {sparks > 0 && !reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          {Array.from({ length: 10 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 10;
            return (
              <motion.span
                key={`${sparks}-${i}`}
                className="absolute h-1 w-1 rounded-full bg-[var(--sky-glow)]"
                initial={{ opacity: 0.95, x: 0, y: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  x: Math.cos(angle) * 130,
                  y: Math.sin(angle) * 130,
                  scale: 0.2,
                }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
            );
          })}
        </div>
      )}

      {/* A very quiet nudge — present, never shouting. */}
      <AnimatePresence mode="wait">
        {stage < FINAL_STAGE && (
          <motion.p
            key={hintForStage}
            className="eyebrow"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0, 0.75, 0.4, 0.75], y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{
              opacity: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
            }}
          >
            {hintForStage}
          </motion.p>
        )}
      </AnimatePresence>
    </SceneShell>
  );
}
