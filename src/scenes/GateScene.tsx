import { useState } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { LuminousButton } from "@/components/LuminousButton";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { haptic } from "@/hooks/usePointerParallax";
import { useTimers } from "@/hooks/useTimers";
import { useQuality } from "@/hooks/useQuality";

const { copy } = experienceConfig;

/**
 * First contact, and the gesture the whole audio stack depends on.
 *
 * Nothing autoplays before this: the press is what creates the AudioContext,
 * starts the optional music and lets the story move. Until then the screen is
 * deliberately almost empty.
 */
export function GateScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const unlockState = useExperience((s) => s.unlock);
  const { unlock, play } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);

    // Order matters: the AudioContext has to be created inside the gesture.
    unlock();
    unlockState();
    play("chime");
    haptic(14);

    after(reducedMotion ? 240 : 760, nextScene);
  };

  return (
    <SceneShell className="gap-[var(--stack-lg)]">
      {/* A single hairline of light: the first thing that exists in this world. */}
      <motion.span
        aria-hidden="true"
        className="block h-px w-24 origin-center"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgb(var(--rgb-glow) / 0.9), transparent)",
        }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: opening ? 0 : 1 }}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
      />

      <motion.h1
        className="text-balance text-[length:var(--text-xl)] font-light leading-[1.28] tracking-[-0.015em] text-[var(--ice)]"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 18, filter: "blur(10px)" }}
        animate={{
          opacity: opening ? 0 : 1,
          y: 0,
          filter: "blur(0px)",
        }}
        transition={{ duration: 1.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {copy.gateTitle}
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
        animate={{ opacity: opening ? 0 : 1, y: 0 }}
        transition={{ duration: 1, delay: 1.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <LuminousButton onClick={handleOpen}>
          {copy.gateAction}
          <span aria-hidden="true">✨</span>
        </LuminousButton>
      </motion.div>

      {/* The light the button leaves behind as the scene hands over. */}
      {opening && !reducedMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(56,189,248,0.4) 40%, transparent 70%)",
          }}
          initial={{ scale: 0.2, opacity: 0.9 }}
          animate={{ scale: 9, opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </SceneShell>
  );
}
