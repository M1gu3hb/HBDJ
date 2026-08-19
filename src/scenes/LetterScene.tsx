import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { Envelope3D } from "@/components/Envelope3D";
import { LuminousButton } from "@/components/LuminousButton";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { haptic } from "@/hooks/usePointerParallax";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";

const { letter, copy } = experienceConfig;

type Phase = "lead" | "closed" | "opening" | "reading";

/**
 * The private part of the story.
 *
 * The envelope opens in 3D, then the letter itself is rendered as flat, plain
 * type — no perspective, no tilt, no typewriter. Long text inside a
 * transformed element is a legibility trap on a phone, and a letter that is
 * hard to read is a letter that does not get read.
 */
export function LetterScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const setLetterOpened = useExperience((s) => s.setLetterOpened);
  const { play, duck } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();

  const [phase, setPhase] = useState<Phase>("lead");

  useEffect(() => {
    // The music has already ducked for this scene; give it room to land.
    duck(0.18, 1400);
    after(reducedMotion ? 900 : 2600, () => setPhase((p) => (p === "lead" ? "closed" : p)));
  }, [after, duck, reducedMotion]);

  const handleOpen = useCallback(() => {
    setPhase("opening");
    play("paper");
    haptic(12);
  }, [play]);

  const handleOpened = useCallback(() => {
    setPhase("reading");
    setLetterOpened(true);
  }, [setLetterOpened]);

  return (
    <SceneShell className="gap-[var(--stack-md)]">
      <AnimatePresence mode="wait">
        {/* ── "Una última cosa…" ─────────────────────────────────────── */}
        {phase === "lead" && (
          <motion.p
            key="lead"
            className="text-balance text-[length:var(--text-lg)] font-extralight text-[rgb(var(--rgb-ice)/0.82)]"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 16, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(12px)" }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {copy.letterLead}
          </motion.p>
        )}

        {/* ── The envelope ───────────────────────────────────────────── */}
        {(phase === "closed" || phase === "opening") && (
          <motion.div
            key="envelope"
            className="flex flex-col items-center gap-[var(--stack-md)]"
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.82, y: reducedMotion ? 0 : 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.34, 1.4, 0.64, 1] }}
          >
            <Envelope3D
              open={phase === "opening"}
              onOpen={handleOpen}
              onOpened={handleOpened}
              label={phase === "opening" ? "Abriendo la carta" : "Abrir la carta"}
            />

            <AnimatePresence>
              {phase === "closed" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <LuminousButton onClick={handleOpen}>{copy.letterAction}</LuminousButton>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── The letter ─────────────────────────────────────────────── */}
        {phase === "reading" && (
          <LetterBody key="letter" onDone={nextScene} reducedMotion={reducedMotion} />
        )}
      </AnimatePresence>
    </SceneShell>
  );
}

function LetterBody({ onDone, reducedMotion }: { onDone: () => void; reducedMotion: boolean }) {
  const paragraphs = letter.body;
  // The last paragraph's reveal, plus a beat, before the way out appears.
  const doneDelay = reducedMotion ? 0.3 : 0.55 + paragraphs.length * 0.42 + 0.9;

  return (
    <motion.article
      className="relative flex w-full max-w-[min(34rem,90vw)] flex-col overflow-hidden rounded-2xl"
      style={{
        background: "linear-gradient(168deg, #f8fbff 0%, #eef5fc 46%, #dfebf8 100%)",
        boxShadow: "0 40px 90px -40px rgba(1,3,10,0.95), inset 0 1px 0 rgba(255,255,255,0.9)",
        // Never taller than the viewport minus the safe areas and the button.
        maxHeight: "calc(100dvh - var(--safe-top) - var(--safe-bottom) - 11rem)",
      }}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 34, scale: reducedMotion ? 1 : 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reducedMotion ? 0.35 : 1.1, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* A hairline of blue along the top edge, like a letterhead rule. */}
      <span
        aria-hidden="true"
        className="block h-[3px] w-full"
        style={{ background: "linear-gradient(90deg, #0b3d91, #38bdf8, #0b3d91)" }}
      />

      {/* `min-h-0` is what lets this flex child actually shrink, which is what
          makes the inner scroll region exist at all. */}
      <div className="relative min-h-0 flex-1">
        <div className="scroll-y h-full px-[clamp(1.4rem,6vw,2.75rem)] py-[clamp(1.6rem,5vw,2.5rem)] text-left">
          <motion.h2
            className="mb-[1.2em] font-letter text-[clamp(1.5rem,1.1rem+1.8vw,2.15rem)] font-medium leading-tight text-[#0b2a5c]"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: reducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {letter.heading}
          </motion.h2>

          {/* Paragraph-by-paragraph reveal. Deliberately not letter-by-letter:
              a typewriter on a full letter is exhausting to sit through. */}
          {paragraphs.map((paragraph, i) => (
            <motion.p
              key={i}
              className="mb-[0.95em] font-letter text-[clamp(1.02rem,0.95rem+0.5vw,1.28rem)] leading-[1.72] text-[#16305c]"
              initial={{ opacity: 0, y: reducedMotion ? 0 : 14, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                duration: reducedMotion ? 0.3 : 1,
                delay: reducedMotion ? 0 : 0.55 + i * 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {paragraph}
            </motion.p>
          ))}

          <motion.p
            className="mt-[1.5em] pl-[0.15em] font-script text-[clamp(2rem,1.4rem+2.6vw,3rem)] leading-none text-[#0b3d91]"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 1,
              delay: reducedMotion ? 0.1 : 0.55 + paragraphs.length * 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {letter.signature}
          </motion.p>
        </div>

        {/* A soft edge so text scrolling out of view fades rather than cuts.
            It belongs to the scroll region, not the card — anchored to the
            card it would sit on top of the button instead. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
          style={{ background: "linear-gradient(to top, #e4eef9, rgba(228,238,249,0))" }}
        />
      </div>

      <motion.div
        className="flex justify-center pb-[clamp(1rem,3vw,1.5rem)]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: doneDelay, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          type="button"
          onClick={onDone}
          className="min-h-[44px] rounded-full px-6 text-[length:var(--text-xs)] font-medium uppercase tracking-[0.28em] text-[#0b3d91] transition-colors hover:text-[#2563eb]"
        >
          Cerrar
        </button>
      </motion.div>
    </motion.article>
  );
}
