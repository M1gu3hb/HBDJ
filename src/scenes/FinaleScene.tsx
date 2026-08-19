import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { JuliaSignature } from "@/components/JuliaSignature";
import { LuminousButton } from "@/components/LuminousButton";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { useQuality } from "@/hooks/useQuality";

const { recipient, copy } = experienceConfig;

/**
 * The room the story leaves you in.
 *
 * Deliberately not a fade to black: the particles keep drifting, the light
 * stays on and the music holds. The name is written a second time — shorter
 * and smaller than the intro, because by now it is a reminder, not a reveal.
 */
export function FinaleScene() {
  const restart = useExperience((s) => s.restart);
  const { play } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const [signed, setSigned] = useState(false);

  const handleReplay = useCallback(() => {
    play("whoosh");
    restart();
  }, [play, restart]);

  return (
    <SceneShell className="gap-[var(--stack-md)]">
      <JuliaSignature
        text={recipient.name}
        size="compact"
        delay={340}
        duration={2100}
        onComplete={() => setSigned(true)}
      />

      <motion.p
        className="text-[length:var(--text-lg)] font-light tracking-[-0.01em] text-[var(--ice)]"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 14, filter: "blur(8px)" }}
        animate={signed ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {copy.finaleTitle}
      </motion.p>

      <motion.p
        className="text-[length:var(--text-base)] font-light text-[rgb(var(--rgb-ice)/0.66)]"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
        animate={signed ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.1, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
      >
        {copy.finaleSubtitle}
      </motion.p>

      <motion.div
        className="mt-[var(--stack-sm)]"
        initial={{ opacity: 0, y: 12 }}
        animate={signed ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1, delay: 1.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <LuminousButton variant="ghost" onClick={handleReplay}>
          {copy.replay}
        </LuminousButton>
      </motion.div>
    </SceneShell>
  );
}
