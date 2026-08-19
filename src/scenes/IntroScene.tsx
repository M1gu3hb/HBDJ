import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { JuliaSignature } from "@/components/JuliaSignature";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { useTimers } from "@/hooks/useTimers";
import { useQuality } from "@/hooks/useQuality";

const { recipient, copy } = experienceConfig;

/**
 * The name arrives before anything else does.
 *
 * One protagonist on screen at a time: the signature writes itself alone, and
 * only once it has landed does the single line of text follow. The scene then
 * hands over on its own — there is nothing here to tap.
 */
export function IntroScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { play } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();
  const [signed, setSigned] = useState(false);

  const handleSigned = useCallback(() => {
    setSigned(true);
    play("chime");
    // Let the name breathe, then let the line breathe, then move.
    after(reducedMotion ? 1600 : 4200, nextScene);
  }, [after, nextScene, play, reducedMotion]);

  return (
    <SceneShell className="gap-[var(--stack-md)]">
      <JuliaSignature text={recipient.name} delay={520} duration={2600} onComplete={handleSigned} />

      <motion.p
        className="text-balance text-[length:var(--text-lg)] font-light tracking-[-0.01em] text-[rgb(var(--rgb-ice)/0.82)]"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 16, filter: "blur(8px)" }}
        animate={signed ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 1.4, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        {copy.introSubtitle}
      </motion.p>

      {/* A thin line closes the lockup, the way a signature sits above a rule. */}
      <motion.span
        aria-hidden="true"
        className="block h-px w-32"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgb(var(--rgb-glow) / 0.55), transparent)",
        }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={signed ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.6, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
    </SceneShell>
  );
}
