import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { Fireworks } from "@/effects/Fireworks";
import { Balloons } from "@/effects/Balloons";
import { useConfetti } from "@/effects/useConfetti";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { haptic } from "@/hooks/usePointerParallax";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";

const { copy } = experienceConfig;

/** The beat sheet. Everything below is timed against this. */
const BEATS = {
  flash: 0,
  fireworks: 140,
  headline: 620,
  cannons: 900,
  subtitle: 1500,
  stars: 1800,
  balloons: 2200,
  decay: 7200,
  exit: 10400,
} as const;

/**
 * The loudest moment in the story — and still choreographed.
 *
 * Everything here fires once, in a fixed order, and then decays. Nothing
 * loops: the confetti stops, the fireworks run out of shells, the balloons
 * leave the frame. That decay is what makes the letter afterwards feel quiet
 * instead of merely next.
 */
export function CelebrationScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { play, duck } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();
  const { cannons, stars, drift } = useConfetti();

  const [flash, setFlash] = useState(false);
  const [fireworksKey, setFireworksKey] = useState(0);
  const [showHeadline, setShowHeadline] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [balloonsUp, setBalloonsUp] = useState(false);
  const [decaying, setDecaying] = useState(false);

  const stopDrift = useRef<(() => void) | null>(null);

  useEffect(() => {
    const speed = reducedMotion ? 0.45 : 1;
    const at = (ms: number, fn: () => void) => after(Math.round(ms * speed), fn);

    // 1 — a flash so short it registers as impact, not as a strobe.
    setFlash(true);
    after(180, () => setFlash(false));

    // 2 — the music comes back up.
    duck(1, 420);
    play("boom");
    haptic([24, 40, 60]);

    at(BEATS.fireworks, () => setFireworksKey(1));
    at(BEATS.headline, () => setShowHeadline(true));
    at(BEATS.cannons, cannons);
    at(BEATS.subtitle, () => setShowSubtitle(true));
    at(BEATS.stars, stars);
    at(BEATS.balloons, () => setBalloonsUp(true));

    at(BEATS.decay, () => {
      setDecaying(true);
      stopDrift.current = drift(2200);
    });

    at(BEATS.exit, nextScene);

    return () => {
      stopDrift.current?.();
    };
  }, [after, cannons, drift, duck, nextScene, play, reducedMotion, stars]);

  return (
    <SceneShell bare>
      <div className="relative h-full w-full">
        <Fireworks runKey={fireworksKey} />
        <Balloons active={balloonsUp && !decaying} />

        <div className="scene-layer">
          <div className="relative flex flex-col items-center gap-[var(--stack-md)]">
            <motion.h2
              className="text-balance text-[clamp(1.95rem,1.25rem+3.5vw,3.4rem)] font-light leading-[1.12] tracking-[-0.025em] text-[var(--white)]"
              style={{ textShadow: "0 4px 46px rgb(37 99 235 / 0.55)" }}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.86, filter: "blur(16px)" }}
              animate={
                showHeadline ? { opacity: decaying ? 0.9 : 1, scale: 1, filter: "blur(0px)" } : {}
              }
              transition={{ duration: reducedMotion ? 0.4 : 1.15, ease: [0.16, 1, 0.3, 1] }}
            >
              {copy.celebrationTitle}
            </motion.h2>

            <motion.p
              className="text-[length:var(--text-base)] font-light tracking-[0.02em] text-[rgb(var(--rgb-ice)/0.78)]"
              initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
              animate={showSubtitle ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              {copy.celebrationSubtitle} <span aria-hidden="true">✨</span>
            </motion.p>
          </div>
        </div>

        {/* The impact flash. One frame's worth, well under any
            photosensitivity threshold. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 44%, rgba(255,255,255,0.92) 0%, rgba(56,189,248,0.55) 38%, rgba(37,99,235,0) 72%)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: flash ? (reducedMotion ? 0.3 : 0.85) : 0 }}
          transition={{ duration: flash ? 0.08 : 0.55, ease: "easeOut" }}
        />
      </div>
    </SceneShell>
  );
}
