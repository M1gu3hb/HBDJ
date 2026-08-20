import { useCallback } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { JuliaSignature } from "@/components/JuliaSignature";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { useTimers } from "@/hooks/useTimers";
import { useQuality } from "@/hooks/useQuality";

const { recipient } = experienceConfig;

/**
 * A deliberately minimal lockup: age, Julia's name being written into the air,
 * and the oversized 17 behind it. No extra sentence competes with the moment.
 */
export function IntroScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { play } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();

  const handleSigned = useCallback(() => {
    play("chime");
    after(reducedMotion ? 1100 : 2200, nextScene);
  }, [after, nextScene, play, reducedMotion]);

  return (
    <SceneShell className="gap-[var(--stack-sm)]">
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 select-none font-semibold leading-none tracking-[-0.12em] text-[rgb(var(--rgb-glow)/0.045)]"
        style={{ fontSize: "clamp(11rem, 48vw, 34rem)" }}
        initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.3 : 2.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {recipient.age}
      </motion.span>

      <motion.p
        className="eyebrow relative z-10"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: reducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        Felices {recipient.age}
      </motion.p>

      <div className="relative z-10 max-w-[92vw]">
        <JuliaSignature text={recipient.name} delay={520} duration={2600} onComplete={handleSigned} />
      </div>
    </SceneShell>
  );
}
