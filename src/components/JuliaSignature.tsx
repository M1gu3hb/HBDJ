import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  text: string;
  /** Milliseconds before the stroke starts. */
  delay?: number;
  /** Milliseconds the stroke takes to travel across the name. */
  duration?: number;
  size?: "hero" | "compact";
  /** Fires once the stroke has landed and the sparks have been released. */
  onComplete?: () => void;
  className?: string;
}

const SPARK_COUNT = 12;

/**
 * The name, written rather than displayed.
 *
 * A left-to-right `clip-path` wipe uncovers the script glyphs while a soft
 * light travels along the leading edge — the effect of a pen laying down ink.
 * A wipe (not per-character animation) because Allura is a connected script:
 * animating letters individually visibly breaks the joins between them.
 *
 * Only `clip-path`, `transform` and `opacity` animate, so the whole thing
 * stays on the compositor.
 */
export function JuliaSignature({
  text,
  delay = 0,
  duration = 2400,
  size = "hero",
  onComplete,
  className = "",
}: Props) {
  const quality = useQuality();
  const progress = useMotionValue(0);
  const [landed, setLanded] = useState(false);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  const reduced = quality.reducedMotion;

  useEffect(() => {
    const effectiveDuration = reduced ? 0.45 : duration / 1000;
    const controls = animate(progress, 1, {
      duration: effectiveDuration,
      delay: (reduced ? Math.min(delay, 200) : delay) / 1000,
      // Slight ease-in, long ease-out: a pen starts deliberately and glides.
      ease: reduced ? "easeOut" : [0.62, 0.02, 0.24, 1],
      onComplete: () => {
        setLanded(true);
        completeRef.current?.();
      },
    });
    return () => {
      controls.stop();
      progress.set(0);
      setLanded(false);
    };
  }, [progress, delay, duration, reduced]);

  // The wipe: inset from the right, retreating to zero.
  const revealRight = useTransform(progress, [0, 1], [100, 0]);
  const clip = useMotionTemplate`inset(-25% ${revealRight}% -35% -6%)`;
  const penLeft = useTransform(progress, [0, 1], ["0%", "100%"]);
  const penOpacity = useTransform(progress, [0, 0.06, 0.9, 1], [0, 1, 1, 0]);
  // A whisper of settle: the name arrives, then relaxes into place.
  const settle = useTransform(progress, [0, 0.75, 1], [1.5, 0.35, 0]);
  const skew = useTransform(settle, (v) => `${v * 1.6}deg`);

  const sparks = useMemo(
    () =>
      Array.from(
        { length: Math.max(4, Math.round(SPARK_COUNT * quality.particleScale)) },
        (_, i) => ({
          left: 12 + ((i * 73) % 76),
          drift: ((i * 37) % 40) - 20,
          size: 2 + ((i * 17) % 3),
          delay: (i % 5) * 0.09,
          duration: 1.6 + ((i * 13) % 9) / 10,
        }),
      ),
    [quality.particleScale],
  );

  const fontSize = size === "hero" ? "var(--text-signature)" : "var(--text-signature-sm)";

  return (
    <div className={`relative inline-block select-none ${className}`}>
      {/* Faint under-layer: the ink the pen is about to lay down. */}
      <span
        aria-hidden="true"
        className="signature-type block text-[var(--ice)] opacity-[0.06]"
        style={{ fontSize }}
      >
        {text}
      </span>

      {/* The written name. */}
      <motion.span
        className="signature-type absolute inset-0 block will-change-[clip-path]"
        style={{ fontSize, clipPath: clip, skewX: reduced ? 0 : skew }}
        aria-hidden="true"
      >
        <span
          className="block bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(104deg, var(--ice) 0%, var(--white) 22%, var(--sky-glow) 52%, var(--white) 74%, var(--ice) 100%)",
            filter:
              "drop-shadow(0 0 22px rgb(56 189 248 / 0.35)) drop-shadow(0 2px 40px rgb(37 99 235 / 0.28))",
          }}
        >
          {text}
        </span>
      </motion.span>

      {/* The pen light riding the leading edge. */}
      {!reduced && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-[42%] w-[8%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[10px]"
          style={{
            left: penLeft,
            opacity: penOpacity,
            background:
              "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(56,189,248,0.55) 42%, rgba(37,99,235,0) 72%)",
          }}
        />
      )}

      {/* Sparks released as the stroke lands. */}
      {landed && !reduced && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {sparks.map((spark, i) => (
            <motion.span
              key={i}
              className="absolute bottom-[22%] rounded-full bg-[var(--sky-glow)]"
              style={{ left: `${spark.left}%`, width: spark.size, height: spark.size }}
              initial={{ opacity: 0, y: 0, scale: 0.6 }}
              animate={{
                opacity: [0, 0.9, 0],
                y: -60 - spark.size * 9,
                x: spark.drift,
                scale: [0.6, 1, 0.3],
              }}
              transition={{ duration: spark.duration, delay: spark.delay, ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      {/* Screen readers get the name once, as text. */}
      <span className="sr-only">{text}</span>
    </div>
  );
}
