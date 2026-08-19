import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { LuminousButton } from "@/components/LuminousButton";
import { WindGust } from "@/effects/WindGust";
import { Fireworks } from "@/effects/Fireworks";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { haptic } from "@/hooks/usePointerParallax";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";
import { EXTINGUISH_MS } from "@/components/Cake3D/Candle";

const Cake3D = lazy(() => import("@/components/Cake3D"));

const { cake, copy } = experienceConfig;

const REVEAL_PROMPT_MS = 2500;
const OFFER_MS = 4000;
const STAGGER_MS = 88;
/** Held silence between the last flame and the wish taking off. */
const SILENCE_MS = 480;
/** How long the wish burns in the sky before the celebration takes over. */
const WISH_MS = 2700;

type Phase = "revealing" | "prompt" | "ready" | "blown";

/**
 * The centre of the whole experience.
 *
 * Blowing is one button — and tapping the cake itself does the same thing.
 * There is no microphone: a permission prompt in the middle of a surprise is a
 * speed bump, and a tap works on every device, every browser, first time.
 *
 * The sequence after that is the point: a gust of wind sweeps the screen, the
 * flames go out left to right in the wind's direction, smoke lifts, the room
 * falls quiet — and then the wish rises off the cake as fireworks.
 */
export function CakeScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const setCandlesBlown = useExperience((s) => s.setCandlesBlown);
  const { play, duck } = useExperienceAudio();
  const { reducedMotion } = useQuality();
  const { after } = useTimers();

  const [phase, setPhase] = useState<Phase>("revealing");
  const [blownAt, setBlownAt] = useState<number | null>(null);
  const [gustKey, setGustKey] = useState(0);
  const [wishKey, setWishKey] = useState(0);

  const blow = useCallback(() => {
    setBlownAt((current) => {
      if (current !== null) return current;

      const stamp = performance.now();
      setPhase("blown");
      setCandlesBlown(true);
      setGustKey(1);
      play("puff");
      haptic([16, 50, 24]);
      // Pull the music almost to nothing so the silence really is silent.
      duck(0.06, 500);

      const extinguishTotal = (cake.candleCount - 1) * STAGGER_MS + EXTINGUISH_MS;
      const wishAt = extinguishTotal + SILENCE_MS;

      after(wishAt, () => {
        setWishKey(1);
        play("chime");
        // The wish lifting is worth a little light back in the room.
        duck(0.4, 900);
      });
      after(wishAt + WISH_MS, nextScene);

      return stamp;
    });
  }, [after, duck, nextScene, play, setCandlesBlown]);

  // ── Opening beats ───────────────────────────────────────────────────────
  useEffect(() => {
    after(reducedMotion ? 600 : REVEAL_PROMPT_MS, () =>
      setPhase((p) => (p === "revealing" ? "prompt" : p)),
    );
    after(reducedMotion ? 1200 : OFFER_MS, () => setPhase((p) => (p === "prompt" ? "ready" : p)));
  }, [after, reducedMotion]);

  // ── Tapping the cake, without hijacking a drag to look at it ───────────
  const pointerStart = useRef<{ x: number; y: number; time: number } | null>(null);

  const handlePointerDown = (event: React.PointerEvent) => {
    pointerStart.current = { x: event.clientX, y: event.clientY, time: performance.now() };
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || blownAt !== null || phase === "revealing") return;

    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    const elapsed = performance.now() - start.time;
    if (moved < 12 && elapsed < 500) blow();
  };

  return (
    <SceneShell bare>
      <div className="relative h-full w-full">
        {/* ── The cake ─────────────────────────────────────────────────── */}
        <div
          className="absolute inset-0"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
        >
          <Suspense fallback={null}>
            <Cake3D candleCount={cake.candleCount} blownAt={blownAt} staggerMs={STAGGER_MS} />
          </Suspense>
        </div>

        {/* A soft floor of darkness so the flames own the frame. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(72% 55% at 50% 44%, transparent 34%, rgba(1,3,10,0.72) 100%)",
          }}
        />

        <WindGust runKey={gustKey} />
        <Fireworks runKey={wishKey} mode="wish" />

        {/* ── Overlay ──────────────────────────────────────────────────── */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-[var(--stack-sm)] px-[var(--gutter)] pb-[calc(var(--safe-bottom)+var(--gutter))]">
          <AnimatePresence mode="wait">
            {phase !== "revealing" && blownAt === null && (
              <motion.p
                key="prompt"
                className="text-balance text-[length:var(--text-xl)] font-extralight tracking-[-0.015em] text-[var(--ice)]"
                initial={{ opacity: 0, y: reducedMotion ? 0 : 18, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(10px)" }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {copy.blowPrompt}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Reserved height so the cake never shifts when the button lands. */}
          <div className="flex min-h-[5.5rem] flex-col items-center justify-start gap-2">
            <AnimatePresence mode="wait">
              {phase === "ready" && blownAt === null && (
                <motion.div
                  key="action"
                  className="pointer-events-auto flex flex-col items-center gap-2"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <LuminousButton onClick={blow} aria-label="Soplar las velas">
                    Soplar <span aria-hidden="true">💨</span>
                  </LuminousButton>
                  <motion.p
                    className="eyebrow"
                    animate={reducedMotion ? { opacity: 0.5 } : { opacity: [0.28, 0.62, 0.28] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  >
                    o toca el pastel
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* The screen dims as the last flame goes out, then lifts again for
            the wish. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--night)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: blownAt === null ? 0 : wishKey ? 0.3 : 0.55 }}
          transition={{ duration: 1.4, delay: blownAt === null ? 0 : 0.4, ease: "easeInOut" }}
        />
      </div>
    </SceneShell>
  );
}
