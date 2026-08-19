import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useExperience } from "@/app/experienceMachine";
import { useQuality } from "@/hooks/useQuality";

const MIN_DURATION = 1150;
const MAX_DURATION = 3200;

/**
 * A short, quiet threshold rather than a loading screen.
 *
 * It waits on the two things that would visibly break if they arrived late —
 * the script font (the name reveal depends on its metrics) and first paint —
 * then holds just long enough to read as intentional. It never waits longer
 * than `MAX_DURATION`, so a slow font CDN cannot strand anyone.
 */
export function BootScene() {
  const goToScene = useExperience((s) => s.goToScene);
  const { reducedMotion } = useQuality();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const started = performance.now();

    const finish = () => {
      if (cancelled) return;
      const elapsed = performance.now() - started;
      const wait = Math.max(0, MIN_DURATION - elapsed);
      window.setTimeout(() => {
        if (!cancelled) setReady(true);
      }, wait);
    };

    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) {
      void fonts.ready.then(finish).catch(finish);
    } else {
      finish();
    }

    const bail = window.setTimeout(finish, MAX_DURATION);
    return () => {
      cancelled = true;
      window.clearTimeout(bail);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => goToScene("gate"), 520);
    return () => window.clearTimeout(id);
  }, [ready, goToScene]);

  return (
    <motion.section
      className="scene-layer"
      initial={{ opacity: 1 }}
      animate={{ opacity: ready ? 0 : 1 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Particles converging into a single point of light. */}
        {!reducedMotion &&
          Array.from({ length: 6 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 6;
            return (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-[var(--sky-glow)]"
                initial={{ x: Math.cos(angle) * 48, y: Math.sin(angle) * 48, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: [0, 0.9, 0] }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.11,
                  repeat: Infinity,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            );
          })}

        {/* The core: a small blue point that breathes. */}
        <motion.span
          className="h-2 w-2 rounded-full bg-[var(--ice)]"
          style={{ boxShadow: "0 0 24px 4px rgb(var(--rgb-glow) / 0.75)" }}
          animate={reducedMotion ? { opacity: 1 } : { scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="sr-only">Preparando la experiencia…</p>
    </motion.section>
  );
}
