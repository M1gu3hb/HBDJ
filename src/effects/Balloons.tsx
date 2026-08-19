import { useMemo } from "react";
import { motion } from "framer-motion";
import { useQuality } from "@/hooks/useQuality";

/**
 * A handful of balloons crossing the frame once.
 *
 * Drawn as SVG rather than the 🎈 emoji: an emoji would pull in whatever the
 * OS decides a balloon looks like — usually red — and break the palette on the
 * one screen that has to hold it together.
 */
export function Balloons({ active }: { active: boolean }) {
  const quality = useQuality();

  const balloons = useMemo(() => {
    const count = Math.max(2, Math.round(6 * quality.particleScale));
    return Array.from({ length: count }, (_, i) => ({
      left: 6 + ((i * 137) % 88),
      delay: (i % 4) * 0.55 + i * 0.17,
      duration: 9 + ((i * 31) % 50) / 10,
      scale: 0.6 + ((i * 23) % 45) / 100,
      sway: i % 2 === 0 ? 26 : -26,
      tone: i % 3,
    }));
  }, [quality.particleScale]);

  if (!active || quality.reducedMotion) return null;

  const tones = [
    { body: "#2563eb", light: "#7dd3fc" },
    { body: "#0b3d91", light: "#38bdf8" },
    { body: "#c7d2e4", light: "#ffffff" },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {balloons.map((balloon, i) => {
        const tone = tones[balloon.tone];
        return (
          <motion.div
            key={i}
            className="absolute bottom-[-16vh]"
            style={{ left: `${balloon.left}%`, scale: balloon.scale }}
            initial={{ y: 0, x: 0, opacity: 0 }}
            animate={{
              y: "-130vh",
              x: [0, balloon.sway, -balloon.sway * 0.6, 0],
              opacity: [0, 0.85, 0.85, 0],
            }}
            transition={{
              duration: balloon.duration,
              delay: balloon.delay,
              ease: "linear",
              x: { duration: balloon.duration, ease: "easeInOut" },
              opacity: { duration: balloon.duration, times: [0, 0.12, 0.78, 1] },
            }}
          >
            <svg width="46" height="70" viewBox="0 0 46 70" fill="none">
              <defs>
                <radialGradient id={`balloon-${i}`} cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stopColor={tone.light} />
                  <stop offset="58%" stopColor={tone.body} />
                  <stop offset="100%" stopColor="#041229" />
                </radialGradient>
              </defs>
              <ellipse cx="23" cy="24" rx="18" ry="22" fill={`url(#balloon-${i})`} />
              <path d="M23 46 l-3.4 5 h6.8 z" fill={tone.body} />
              <path
                d="M23 51 q5 7 0 12 q-5 6 0 7"
                stroke="rgb(199 210 228 / 0.45)"
                strokeWidth="1"
                fill="none"
              />
            </svg>
          </motion.div>
        );
      })}
    </div>
  );
}
