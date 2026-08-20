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
 * The age lands first as a quiet editorial marker, then Julia's name is written
 * over it. Keeping the long birthday phrase out of the script lockup protects
 * the composition on narrow phones while still making "17" unmistakable.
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
    after(reducedMotion ? 1600 : 4200, nextScene);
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

      <motion.p
        className="relative z-10 max-w-[min(34rem,88vw)] text-balance text-[length:var(--text-lg)] font-light tracking-[-0.01em] text-[rgb(var(--rgb-ice)/0.82)]"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 16, filter: "blur(8px)" }}
        animate={signed ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 1.4, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        {copy.introSubtitle}
      </motion.p>

      <motion.span
        aria-hidden="true"
        className="relative z-10 block h-px w-32"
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
