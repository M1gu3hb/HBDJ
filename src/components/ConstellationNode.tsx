import { motion, useTransform, type MotionValue } from "framer-motion";

interface Props {
  index: number;
  text: string;
  x: number;
  y: number;
  depth: number;
  /** 0–1. Brighter stars are larger and reach further. */
  magnitude: number;
  selected: boolean;
  dimmed: boolean;
  visited: boolean;
  showLabel: boolean;
  reducedMotion: boolean;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
  onSelect: (index: number) => void;
}

/** A tapered bar of light — one arm of a diffraction spike. */
function Spike({
  angle,
  length,
  opacity,
  thickness = 1,
}: {
  angle: number;
  length: number;
  opacity: number;
  thickness?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 origin-center"
      style={{
        width: length,
        height: thickness,
        opacity,
        transform: `translate(-50%, -50%) rotate(${angle}deg)`,
        background:
          "linear-gradient(90deg, transparent 0%, rgba(186,224,252,0.62) 28%, #ffffff 50%, rgba(186,224,252,0.62) 72%, transparent 100%)",
        borderRadius: "999px",
      }}
    />
  );
}

/**
 * One star in the constellation.
 *
 * The interactive stars intentionally sit a clear step above the background
 * dust now: larger incandescent cores, brighter blooms and stronger spikes make
 * every tappable point immediately legible on phone, tablet and desktop.
 */
export function ConstellationNode({
  index,
  text,
  x,
  y,
  depth,
  magnitude,
  selected,
  dimmed,
  visited,
  showLabel,
  reducedMotion,
  parallaxX,
  parallaxY,
  onSelect,
}: Props) {
  const amount = reducedMotion ? 0 : depth * 18;
  const driftX = useTransform(parallaxX, [-1, 1], [amount, -amount]);
  const driftY = useTransform(parallaxY, [-1, 1], [amount * 0.65, -amount * 0.65]);

  const core = 4.8 + magnitude * 4.4;
  const spike = 32 + magnitude * 40;
  const halo = 36 + magnitude * 38;

  const twinkleDuration = 2.6 + ((index * 7) % 5) * 0.55;
  const twinkleDelay = ((index * 13) % 9) * 0.31;

  const activeCore = selected ? core * 1.5 : visited ? core * 1.14 : core;
  const activeSpike = selected ? spike * 1.55 : visited ? spike * 1.1 : spike;
  const activeHalo = selected ? halo * 1.8 : visited ? halo * 1.18 : halo;
  const brightness = selected ? 1 : visited ? 0.98 : 0.9;

  return (
    <div
      className="absolute"
      style={{ left: `${x * 100}%`, top: `${y * 100}%`, transform: "translate(-50%, -50%)" }}
    >
      <motion.div
        style={{ x: driftX, y: driftY }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: dimmed ? 0.55 : 1, scale: 1 }}
        transition={{
          opacity: { duration: 0.6, ease: "easeOut" },
          scale: {
            duration: 1.1,
            delay: reducedMotion ? 0 : 0.25 + index * 0.15,
            ease: [0.34, 1.56, 0.64, 1],
          },
        }}
      >
        <button
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Recuerdo ${index + 1}: ${text}`}
          aria-pressed={selected}
          className="relative flex h-14 w-14 items-center justify-center rounded-full"
        >
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            animate={
              reducedMotion
                ? { opacity: brightness }
                : { opacity: [brightness * 0.84, brightness, brightness * 0.84] }
            }
            transition={{
              duration: twinkleDuration,
              delay: twinkleDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <motion.span
              className="absolute left-1/2 top-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(125,211,252,0.5) 30%, rgba(37,99,235,0.2) 56%, transparent 76%)",
              }}
              animate={{
                width: activeHalo,
                height: activeHalo,
                x: "-50%",
                y: "-50%",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
            />

            <motion.span
              className="absolute inset-0"
              animate={{ scale: activeSpike / spike }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
            >
              <Spike angle={0} length={spike} opacity={0.96} thickness={1.35} />
              <Spike angle={90} length={spike * 0.82} opacity={0.88} thickness={1.2} />
              <Spike angle={45} length={spike * 0.46} opacity={0.46} thickness={1.05} />
              <Spike angle={-45} length={spike * 0.46} opacity={0.46} thickness={1.05} />
            </motion.span>

            <motion.span
              className="absolute left-1/2 top-1/2 rounded-full bg-white"
              style={{ boxShadow: "0 0 14px 3px rgba(224,242,254,1), 0 0 28px 6px rgba(56,189,248,0.3)" }}
              animate={{ width: activeCore, height: activeCore, x: "-50%", y: "-50%" }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            />
          </motion.span>

          {selected && !reducedMotion && (
            <motion.span
              key={`ring-${index}`}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border"
              style={{ borderColor: "rgb(var(--rgb-glow) / 0.65)" }}
              initial={{ width: 12, height: 12, opacity: 0.95, x: "-50%", y: "-50%" }}
              animate={{ width: 100, height: 100, opacity: 0, x: "-50%", y: "-50%" }}
              transition={{ duration: 1.3, ease: "easeOut" }}
            />
          )}
        </button>

        {showLabel && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-full w-[11rem] -translate-x-1/2 pt-2 text-[length:var(--text-xs)] font-light leading-snug text-[rgb(var(--rgb-ice)/0.82)]"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: selected ? 1 : 0, y: selected ? 0 : -6 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {text}
          </motion.span>
        )}
      </motion.div>
    </div>
  );
}
