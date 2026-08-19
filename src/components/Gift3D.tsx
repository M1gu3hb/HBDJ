import { forwardRef, useEffect, useRef, type CSSProperties } from "react";
import { motion, useAnimationControls } from "framer-motion";
import gsap from "gsap";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  /** 0 = closed, 1 = nudged, 2 = ribbon loose, 3 = opening. */
  stage: number;
  onPress: () => void;
  /** Fired when the opening choreography finishes. */
  onOpened: () => void;
  label: string;
}

const HALF = "calc(var(--gift-size) / 2)";

const faceBase: CSSProperties = {
  position: "absolute",
  inset: 0,
  backfaceVisibility: "hidden",
};

/**
 * A gift box built out of CSS 3D planes.
 *
 * No WebGL here on purpose: a six-plane box with a real ribbon costs a few
 * kilobytes and composites on the GPU, where a second WebGL context would
 * mean a second renderer alive at the same time as the cake's.
 *
 * The two animation systems are kept strictly apart — Framer Motion owns the
 * outer wrapper (float, wobble, hop) and GSAP owns the lid and the light
 * inside. They never touch the same element, let alone the same property.
 */
export function Gift3D({ stage, onPress, onOpened, label }: Props) {
  const { reducedMotion } = useQuality();
  const lidRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  // ── Framer Motion: the box's own body language ────────────────────────
  useEffect(() => {
    if (stage === 1) {
      void controls.start(
        reducedMotion
          ? { scale: [1, 1.03, 1] }
          : { rotate: [0, -4.5, 3.5, -2, 0], scale: [1, 1.04, 1] },
        { duration: 0.62, ease: "easeOut" },
      );
    } else if (stage === 2) {
      void controls.start(
        reducedMotion ? { scale: [1, 1.04, 1] } : { y: [0, -26, 0], rotate: [0, 2.5, -1.5, 0] },
        { duration: 0.72, ease: [0.34, 1.56, 0.64, 1] },
      );
    }
  }, [stage, controls, reducedMotion]);

  // ── GSAP: the opening sequence ────────────────────────────────────────
  useEffect(() => {
    if (stage < 3) return;

    const timeline = gsap.timeline({
      onComplete: () => onOpenedRef.current(),
    });

    if (reducedMotion) {
      timeline
        .to(lidRef.current, { yPercent: -260, opacity: 0, duration: 0.4 })
        .to([beamRef.current, glowRef.current], { opacity: 1, duration: 0.4 }, 0);
    } else {
      timeline
        // The lid resists for a beat, then lets go.
        .to(lidRef.current, { y: -8, duration: 0.22, ease: "power2.out" })
        .to(
          lidRef.current,
          { y: -190, rotateZ: -19, rotateX: 26, duration: 1.05, ease: "power3.out" },
          ">-0.02",
        )
        .to(lidRef.current, { opacity: 0, duration: 0.5 }, ">-0.55")
        // Light escapes as soon as the seal breaks.
        .fromTo(
          glowRef.current,
          { opacity: 0, scale: 0.3 },
          { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
          0.24,
        )
        .fromTo(
          beamRef.current,
          { opacity: 0, scaleY: 0.1 },
          { opacity: 0.9, scaleY: 1, duration: 1.1, ease: "power2.out" },
          0.3,
        );
    }

    return () => {
      timeline.kill();
    };
  }, [stage, reducedMotion]);

  // The ribbon loosens on the second press — a separate node, so GSAP can own
  // it without colliding with the wrapper's Framer Motion transforms.
  useEffect(() => {
    if (stage !== 2 || !ribbonRef.current) return;
    const tween = gsap.to(ribbonRef.current, {
      opacity: 0.35,
      scaleY: 1.12,
      duration: 0.8,
      ease: "power2.out",
    });
    return () => {
      tween.kill();
    };
  }, [stage]);

  const opening = stage >= 3;

  return (
    <div
      className="relative flex items-center justify-center"
      style={
        {
          // Height is part of the constraint, not just width: on a landscape
          // phone a purely width-based box is taller than the whole screen.
          "--gift-size": "clamp(5.5rem, min(38vw, 34vh), 14rem)",
          perspective: "1100px",
          width: "min(70vw, 52vh, 22rem)",
          height: "min(70vw, 52vh, 22rem)",
        } as CSSProperties
      }
    >
      {/* Light escaping the open box. */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{
          background:
            "radial-gradient(circle, rgba(224,242,254,0.55) 0%, rgba(56,189,248,0.35) 30%, rgba(37,99,235,0.12) 55%, transparent 74%)",
          filter: "blur(6px)",
        }}
      />
      <div
        ref={beamRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/2 left-1/2 h-[70%] w-[46%] -translate-x-1/2 origin-bottom opacity-0"
        style={{
          background:
            "linear-gradient(to top, rgba(224,242,254,0.5) 0%, rgba(56,189,248,0.18) 45%, transparent 92%)",
          clipPath: "polygon(38% 100%, 62% 100%, 100% 0%, 0% 0%)",
          filter: "blur(3px)",
        }}
      />

      <motion.button
        type="button"
        onClick={onPress}
        disabled={opening}
        aria-label={label}
        className="relative block h-[var(--gift-size)] w-[var(--gift-size)] rounded-lg disabled:cursor-default"
        style={{ transformStyle: "preserve-3d" }}
        animate={controls}
        initial={{ rotate: 0, y: 0, scale: 1 }}
        whileTap={opening || reducedMotion ? undefined : { scale: 0.96 }}
      >
        {/* Slow idle float, independent of the press reactions above. */}
        <motion.div
          className="h-full w-full"
          style={{ transformStyle: "preserve-3d" }}
          animate={reducedMotion ? {} : { y: [0, -10, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div
            className="h-full w-full"
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateX(-16deg) rotateY(-28deg)",
            }}
          >
            <GiftBody />
            <GiftRibbon ref={ribbonRef} />
            <GiftLid ref={lidRef} />
          </div>
        </motion.div>
      </motion.button>
    </div>
  );
}

/** The four walls plus the floor of the box. */
function GiftBody() {
  const wall = (transform: string, shade: string): CSSProperties => ({
    ...faceBase,
    transform,
    background: shade,
    border: "1px solid rgb(56 189 248 / 0.16)",
    borderRadius: "3px",
  });

  const front = "linear-gradient(155deg, #123a7a 0%, #0b2a5c 46%, #061a40 100%)";
  const side = "linear-gradient(155deg, #0d2c60 0%, #08204a 50%, #04122c 100%)";
  const back = "linear-gradient(155deg, #0a2450 0%, #061a3c 100%)";

  return (
    <>
      <div style={wall(`translateZ(${HALF})`, front)} />
      <div style={wall(`rotateY(180deg) translateZ(${HALF})`, back)} />
      <div style={wall(`rotateY(90deg) translateZ(${HALF})`, side)} />
      <div style={wall(`rotateY(-90deg) translateZ(${HALF})`, side)} />
      <div style={wall(`rotateX(-90deg) translateZ(${HALF})`, "#030b1e")} />
      {/* Interior, revealed the moment the lid clears the rim. */}
      <div
        style={{
          ...faceBase,
          transform: `rotateX(90deg) translateZ(calc(var(--gift-size) * 0.34))`,
          background: "radial-gradient(circle, #cfeeff 0%, #38bdf8 45%, #0b3d91 100%)",
          borderRadius: "3px",
        }}
      />
    </>
  );
}

/** Ribbon bands wrapping the four visible walls. */
const GiftRibbon = forwardRef<HTMLDivElement>(function GiftRibbon(_props, ref) {
  const band: CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "42%",
    width: "16%",
    background:
      "linear-gradient(90deg, rgba(224,242,254,0.5) 0%, #e0f2fe 38%, #ffffff 52%, rgba(199,210,228,0.7) 100%)",
    boxShadow: "0 0 14px rgb(var(--rgb-glow) / 0.35)",
  };

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div style={{ ...faceBase, transform: `translateZ(calc(${HALF} + 0.5px))` }}>
        <div style={band} />
      </div>
      <div style={{ ...faceBase, transform: `rotateY(90deg) translateZ(calc(${HALF} + 0.5px))` }}>
        <div style={band} />
      </div>
      <div style={{ ...faceBase, transform: `rotateY(-90deg) translateZ(calc(${HALF} + 0.5px))` }}>
        <div style={band} />
      </div>
      <div style={{ ...faceBase, transform: `rotateY(180deg) translateZ(calc(${HALF} + 0.5px))` }}>
        <div style={band} />
      </div>
    </div>
  );
});

/** The lid: a plate, a thin skirt and a bow. */
const GiftLid = forwardRef<HTMLDivElement>(function GiftLid(_props, ref) {
  const skirtHeight = "calc(var(--gift-size) * 0.15)";

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute"
      style={{
        left: "-4%",
        top: "-4%",
        width: "108%",
        height: "108%",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Top plate. */}
      <div
        style={{
          ...faceBase,
          transform: `rotateX(90deg) translateZ(calc(${HALF} + var(--gift-size) * 0.075))`,
          background: "linear-gradient(140deg, #1d4ed8 0%, #123a7a 48%, #0b2a5c 100%)",
          border: "1px solid rgb(56 189 248 / 0.3)",
          borderRadius: "3px",
        }}
      >
        {/* Ribbon cross on the lid. */}
        <div className="absolute inset-y-0 left-[42%] w-[16%] bg-[linear-gradient(90deg,rgba(224,242,254,0.55),#ffffff_52%,rgba(199,210,228,0.75))]" />
        <div className="absolute inset-x-0 top-[42%] h-[16%] bg-[linear-gradient(180deg,rgba(224,242,254,0.55),#ffffff_52%,rgba(199,210,228,0.75))]" />
        <GiftBow />
      </div>

      {/* Skirt: the four thin sides that make the lid read as an object. */}
      {[
        `translateZ(calc(${HALF} + var(--gift-size) * 0.04))`,
        `rotateY(90deg) translateZ(calc(${HALF} + var(--gift-size) * 0.04))`,
        `rotateY(-90deg) translateZ(calc(${HALF} + var(--gift-size) * 0.04))`,
        `rotateY(180deg) translateZ(calc(${HALF} + var(--gift-size) * 0.04))`,
      ].map((transform, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `calc(-1 * ${skirtHeight} * 0.1)`,
            height: skirtHeight,
            transform,
            background: "linear-gradient(180deg, #1e4fd0 0%, #0d2c60 100%)",
            border: "1px solid rgb(56 189 248 / 0.22)",
            borderRadius: "2px",
          }}
        />
      ))}
    </div>
  );
});

/** Two loops and a knot — enough to read as a bow at this scale. */
function GiftBow() {
  const loop: CSSProperties = {
    position: "absolute",
    width: "34%",
    height: "26%",
    top: "34%",
    background: "linear-gradient(140deg, #ffffff 0%, #e0f2fe 45%, #9ec9ee 100%)",
    borderRadius: "60% 40% 55% 45%",
    boxShadow: "0 0 12px rgb(var(--rgb-glow) / 0.45)",
  };

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div style={{ ...loop, left: "9%", transform: "rotate(-24deg)" }} />
      <div style={{ ...loop, right: "9%", transform: "rotate(24deg) scaleX(-1)" }} />
      <div
        style={{
          position: "absolute",
          left: "43%",
          top: "42%",
          width: "14%",
          height: "14%",
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #ffffff 0%, #cfe6fa 55%, #7fb4e0 100%)",
          boxShadow: "0 0 16px rgb(var(--rgb-glow) / 0.6)",
        }}
      />
    </div>
  );
}
