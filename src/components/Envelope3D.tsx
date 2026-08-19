import { useEffect, useRef, type CSSProperties } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  open: boolean;
  onOpen: () => void;
  /** Fired once the flap, the paper and the envelope have finished moving. */
  onOpened: () => void;
  label: string;
}

/**
 * A CSS 3D envelope: back panel, paper, front pocket and a hinged flap.
 *
 * The flap is a real plane hinged at its top edge, so it swings through the
 * envelope's own space rather than being faked with a scale. GSAP drives the
 * opening because it is a genuine multi-track sequence — flap, paper and body
 * all moving on overlapping timings — and Framer Motion keeps the idle float,
 * on a different element.
 */
export function Envelope3D({ open, onOpen, onOpened, label }: Props) {
  const { reducedMotion } = useQuality();
  const flapRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  useEffect(() => {
    if (!open) return;

    const timeline = gsap.timeline({ onComplete: () => onOpenedRef.current() });

    if (reducedMotion) {
      timeline
        .to(sealRef.current, { opacity: 0, duration: 0.2 })
        .to(flapRef.current, { rotateX: -168, duration: 0.3 }, 0)
        .to(paperRef.current, { y: "-46%", duration: 0.3 }, 0.1)
        .to(bodyRef.current, { opacity: 0, duration: 0.3 }, 0.3);
    } else {
      timeline
        // The seal gives first.
        .to(sealRef.current, { scale: 0.4, opacity: 0, duration: 0.42, ease: "power2.in" })
        // The flap swings back over the top edge.
        .to(flapRef.current, { rotateX: -168, duration: 0.95, ease: "power3.inOut" }, 0.12)
        // Paper rises out of the pocket…
        .to(paperRef.current, { y: "-52%", duration: 1.15, ease: "power2.out" }, 0.62)
        .to(paperRef.current, { scale: 1.06, duration: 0.9, ease: "power2.out" }, 0.9)
        // …and the envelope sinks away beneath it.
        .to(bodyRef.current, { y: 66, opacity: 0, duration: 0.85, ease: "power2.inOut" }, 1.15)
        .to(paperRef.current, { opacity: 0, duration: 0.5, ease: "power2.in" }, 1.55);
    }

    return () => {
      timeline.kill();
    };
  }, [open, reducedMotion]);

  const surface: CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: "6px",
    backfaceVisibility: "hidden",
  };

  return (
    <div
      className="relative"
      style={{
        perspective: "1200px",
        width: "min(21rem, 78vw)",
        aspectRatio: "1.55 / 1",
      }}
    >
      <motion.div
        className="h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={reducedMotion || open ? {} : { y: [0, -7, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <button
          type="button"
          onClick={onOpen}
          disabled={open}
          aria-label={label}
          className="relative block h-full w-full disabled:cursor-default"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Paper, tucked inside. Sits between the back and the front so it
              genuinely emerges from the pocket. */}
          <div
            ref={paperRef}
            className="absolute left-[6%] top-[6%] h-[88%] w-[88%] rounded-[4px]"
            style={{
              transform: "translateZ(1px)",
              background: "linear-gradient(168deg, #f7fbff 0%, #e6f1fb 52%, #d7e7f6 100%)",
              boxShadow: "0 10px 26px -12px rgba(1,3,10,0.8)",
            }}
          >
            {/* Ruled hint of text — suggestion, not content. */}
            <div className="flex h-full flex-col justify-center gap-[7%] px-[12%]">
              {[0.72, 0.94, 0.84, 0.62].map((width, i) => (
                <span
                  key={i}
                  className="block h-[2px] rounded-full bg-[rgb(11_61_145/0.16)]"
                  style={{ width: `${width * 100}%` }}
                />
              ))}
            </div>
          </div>

          <div ref={bodyRef} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {/* Back panel. */}
            <div
              style={{
                ...surface,
                transform: "translateZ(0px)",
                background: "linear-gradient(160deg, #0d2c60 0%, #061a40 100%)",
                border: "1px solid rgb(56 189 248 / 0.18)",
              }}
            />

            {/* Front pocket, with the folded seams an envelope actually has. */}
            <div
              style={{
                ...surface,
                transform: "translateZ(2px)",
                background: "linear-gradient(155deg, #123a7a 0%, #0b2a5c 55%, #071f47 100%)",
                border: "1px solid rgb(56 189 248 / 0.22)",
                boxShadow: "inset 0 1px 0 rgb(224 242 254 / 0.1)",
                overflow: "hidden",
              }}
            >
              {/* The two side folds only — no crossing seam. An X under a
                  closed flap reads as an envelope turned inside out. */}
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top right, rgb(255 255 255 / 0.05) 0 32%, transparent 32.4%), linear-gradient(to top left, rgb(255 255 255 / 0.05) 0 32%, transparent 32.4%)",
                }}
              />
            </div>

            {/* Flap, hinged along the top edge. */}
            <div
              ref={flapRef}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                height: "62%",
                transform: "translateZ(3px)",
                transformOrigin: "top center",
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #21529f 0%, #16407f 44%, #0c2b5e 100%)",
                borderTop: "1px solid rgb(56 189 248 / 0.32)",
                // A cast shadow along the fold is what separates the flap from
                // the pocket it is lying on.
                filter: "drop-shadow(0 4px 10px rgba(1,3,10,0.55))",
              }}
            />

            {/* Wax seal. */}
            <div
              ref={sealRef}
              className="absolute left-1/2 top-[54%] h-[17%] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                aspectRatio: "1 / 1",
                transform: "translateZ(4px) translate(-50%, -50%)",
                background:
                  "radial-gradient(circle at 34% 30%, #e0f2fe 0%, #38bdf8 45%, #0b3d91 100%)",
                boxShadow:
                  "0 0 22px rgb(var(--rgb-glow) / 0.6), inset 0 -2px 6px rgb(1 3 10 / 0.45)",
              }}
            />
          </div>
        </button>
      </motion.div>
    </div>
  );
}
