import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  text: string | null;
  hint: string;
  index: number | null;
}

/**
 * The reading surface for a selected memory.
 *
 * Pointer-driven tilt and a specular highlight that tracks the cursor —
 * the motion-value + spring approach from Birthday Bloom's PhotoGallery,
 * reworked for a text card. On touch the tilt is dropped entirely: legibility
 * beats novelty on a phone held at arm's length.
 */
export function MemoryCard({ text, hint, index }: Props) {
  const { hasHover, reducedMotion } = useQuality();
  const ref = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 140, damping: 18 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 140, damping: 18 });

  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(38% 60% at ${glareX} ${glareY}, rgba(224,242,254,0.16) 0%, transparent 68%)`;

  const tiltEnabled = hasHover && !reducedMotion;

  const handleMove = (event: React.PointerEvent) => {
    if (!tiltEnabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="w-full" style={{ perspective: 1000 }}>
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        className="relative mx-auto w-full max-w-[min(30rem,88vw)] overflow-hidden rounded-2xl px-[clamp(1.1rem,4vw,2.25rem)] py-[clamp(0.85rem,3.5vh,2.25rem)]"
        style={{
          rotateX: tiltEnabled ? rotateX : 0,
          rotateY: tiltEnabled ? rotateY : 0,
          transformStyle: "preserve-3d",
          background:
            "linear-gradient(158deg, rgba(11,61,145,0.28) 0%, rgba(2,6,23,0.72) 58%, rgba(2,6,23,0.86) 100%)",
          border: "1px solid rgb(var(--rgb-glow) / 0.16)",
          boxShadow: "0 26px 70px -32px rgba(1,3,10,0.95), inset 0 1px 0 rgba(224,242,254,0.08)",
        }}
      >
        {tiltEnabled && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: glare }}
          />
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={index ?? "hint"}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -10, filter: "blur(6px)" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ transform: "translateZ(24px)" }}
          >
            {text ? (
              <p className="text-balance text-[length:var(--text-lg)] font-light leading-[1.4] tracking-[-0.01em] text-[var(--ice)]">
                {text}
              </p>
            ) : (
              <p className="eyebrow" aria-live="polite">
                {hint}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
