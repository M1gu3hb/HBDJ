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
          "linear-gradient(90deg, transparent 0%, rgba(186,224,252,0.5) 28%, #ffffff 50%, rgba(186,224,252,0.5) 72%, transparent 100%)",
        borderRadius: "999px",
      }}
    />
  );
}

/**
 * One star in the constellation.
 *
 * Built the way a bright star actually looks through a lens: a small
 * incandescent core, a soft halo, and four diffraction spikes — plus a fainter
 * pair at 45° that turns it into an eight-point sparkle. Its magnitude drives
 * every dimension, so the constellation has real hierarchy instead of five
 * identical dots.
 *
 * Everything animated here is `transform` or `opacity`, so the whole sky stays
 * on the compositor.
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
  // Nearer stars drift further: that difference is the whole depth cue.
  const amount = reducedMotion ? 0 : depth * 18;
  const driftX = useTransform(parallaxX, [-1, 1], [amount, -amount]);
  const driftY = useTransform(parallaxY, [-1, 1], [amount * 0.65, -amount * 0.65]);

  const core = 3.2 + magnitude * 3.4;
  const spike = 26 + magnitude * 34;
  const halo = 26 + magnitude * 30;

  // Each star breathes on its own clock, so the group never pulses in unison.
  const twinkleDuration = 2.6 + ((index * 7) % 5) * 0.55;
  const twinkleDelay = ((index * 13) % 9) * 0.31;

  const activeCore = selected ? core * 1.5 : visited ? core * 1.14 : core;
  const activeSpike = selected ? spike * 1.62 : visited ? spike * 1.1 : spike;
  const activeHalo = selected ? halo * 1.9 : visited ? halo * 1.2 : halo;
  const brightness = selected ? 1 : visited ? 0.9 : 0.72;

  return (
    // Two elements on purpose: the outer one centres the star on its
    // coordinate, the inner one owns every animated transform. Framer Motion
    // composes `transform` from its own properties, so a translate applied by
    // a utility class on the same element would simply be overwritten — and
    // the star would drift half its hit area away from its constellation line.
    <div
      className="absolute"
      style={{ left: `${x * 100}%`, top: `${y * 100}%`, transform: "translate(-50%, -50%)" }}
    >
      <motion.div
        style={{ x: driftX, y: driftY }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: dimmed ? 0.3 : 1, scale: 1 }}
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
          // Generous invisible hit area around a deliberately small star.
          className="relative flex h-14 w-14 items-center justify-center rounded-full"
        >
          {/* The whole luminous assembly twinkles as one. */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            animate={
              reducedMotion
                ? { opacity: brightness }
                : { opacity: [brightness * 0.72, brightness, brightness * 0.72] }
            }
            transition={{
              duration: twinkleDuration,
              delay: twinkleDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Outer bloom. */}
            <motion.span
              className="absolute left-1/2 top-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.5) 0%, rgba(125,211,252,0.36) 28%, rgba(37,99,235,0.14) 55%, transparent 74%)",
              }}
              animate={{
                width: activeHalo,
                height: activeHalo,
                x: "-50%",
                y: "-50%",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
            />

            {/* Four-point spike, plus a fainter pair at 45°. */}
            <motion.span
              className="absolute inset-0"
              animate={{ scale: activeSpike / spike }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
            >
              <Spike angle={0} length={spike} opacity={0.85} thickness={1.1} />
              <Spike angle={90} length={spike * 0.82} opacity={0.7} thickness={1} />
              <Spike angle={45} length={spike * 0.46} opacity={0.3} />
              <Spike angle={-45} length={spike * 0.46} opacity={0.3} />
            </motion.span>

            {/* Incandescent core. */}
            <motion.span
              className="absolute left-1/2 top-1/2 rounded-full bg-white"
              style={{ boxShadow: "0 0 10px 2px rgba(224,242,254,0.95)" }}
              animate={{ width: activeCore, height: activeCore, x: "-50%", y: "-50%" }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            />
          </motion.span>

          {/* Selection: a ring that expands once and a halo that stays. */}
          {selected && !reducedMotion && (
            <motion.span
              key={`ring-${index}`}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border"
              style={{ borderColor: "rgb(var(--rgb-glow) / 0.55)" }}
              initial={{ width: 12, height: 12, opacity: 0.9, x: "-50%", y: "-50%" }}
              animate={{ width: 96, height: 96, opacity: 0, x: "-50%", y: "-50%" }}
              transition={{ duration: 1.3, ease: "easeOut" }}
            />
          )}
        </button>

        {/* Hover-capable pointers get the phrase in place as well. It is an
            enhancement — the card below is always the source of truth. */}
        {showLabel && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-full w-[11rem] -translate-x-1/2 pt-2 text-[length:var(--text-xs)] font-light leading-snug text-[rgb(var(--rgb-ice)/0.78)]"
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
