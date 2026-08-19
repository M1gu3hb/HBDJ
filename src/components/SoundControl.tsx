import { motion } from "framer-motion";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { useQuality } from "@/hooks/useQuality";

/**
 * The only persistent chrome in the whole experience.
 *
 * It toggles all sound — the optional music track and the synthesised effects
 * together — because to the person holding the phone there is only one thing
 * called "sound". It breathes while active so it reads as alive without
 * competing with the scene for attention.
 */
export function SoundControl({ visible }: { visible: boolean }) {
  const { muted, toggleMuted, play } = useExperienceAudio();
  const { reducedMotion } = useQuality();

  const bars = [0.42, 0.78, 1, 0.62];

  return (
    <motion.button
      type="button"
      onClick={() => {
        const nowMuted = toggleMuted();
        if (!nowMuted) play("tap");
      }}
      aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
      aria-pressed={!muted}
      className="fixed z-50 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-colors duration-300"
      style={{
        top: "calc(var(--safe-top) + 1rem)",
        right: "calc(var(--safe-right) + 1rem)",
        background: "rgba(2,6,23,0.45)",
        border: "1px solid rgb(var(--rgb-ice) / 0.12)",
      }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.8 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      // Fully removed from the tab order while hidden.
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
        {bars.map((height, i) => (
          <motion.span
            className="w-[2px] rounded-full"
            key={i}
            style={{
              background: muted ? "rgb(var(--rgb-ice) / 0.28)" : "var(--sky-glow)",
              boxShadow: muted ? "none" : "0 0 8px rgb(var(--rgb-glow) / 0.7)",
            }}
            animate={
              muted || reducedMotion
                ? { height: 4 }
                : { height: [4, 16 * height, 6, 13 * height, 4] }
            }
            transition={
              muted || reducedMotion
                ? { duration: 0.3 }
                : { duration: 1.6 + i * 0.22, repeat: Infinity, ease: "easeInOut" }
            }
          />
        ))}
      </span>
    </motion.button>
  );
}
