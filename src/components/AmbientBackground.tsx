import { memo, useEffect, useMemo, type CSSProperties } from "react";
import { motion, useMotionTemplate, useSpring, useTransform } from "framer-motion";
import { AMBIENCE, type Scene } from "@/app/experienceMachine";
import { useQuality } from "@/hooks/useQuality";
import { usePointerParallax } from "@/hooks/usePointerParallax";
import { AmbientParticles } from "@/effects/AmbientParticles";

interface Props {
  scene: Scene;
}

const SPRING = { stiffness: 42, damping: 24, mass: 0.9 };

/**
 * One continuous room, lit differently per scene.
 *
 * Rather than swapping backgrounds between scenes (which reads as a cut), a
 * single persistent layer springs its light position, intensity, vignette and
 * particle density toward whatever the current scene asks for.
 */
export const AmbientBackground = memo(function AmbientBackground({ scene }: Props) {
  const quality = useQuality();
  const target = AMBIENCE[scene];

  const glowX = useSpring(target.glow.x, SPRING);
  const glowY = useSpring(target.glow.y, SPRING);
  const intensity = useSpring(target.intensity, SPRING);
  const vignette = useSpring(target.vignette, SPRING);
  const hue = useSpring(target.hue, SPRING);

  useEffect(() => {
    glowX.set(target.glow.x);
    glowY.set(target.glow.y);
    intensity.set(target.intensity);
    vignette.set(target.vignette);
    hue.set(target.hue);
  }, [target, glowX, glowY, intensity, vignette, hue]);

  const parallax = usePointerParallax(!quality.reducedMotion);
  const driftX = useTransform(parallax.x, [-1, 1], [2.5, -2.5]);
  const driftY = useTransform(parallax.y, [-1, 1], [2, -2]);

  const glowLeft = useTransform(
    [glowX, driftX],
    ([g, d]) => `${(g as number) * 100 + (d as number)}%`,
  );
  const glowTop = useTransform(
    [glowY, driftY],
    ([g, d]) => `${(g as number) * 100 + (d as number)}%`,
  );

  // Two stacked radial fields: a wide royal wash and a tight cyan core.
  const washOpacity = useTransform(intensity, [0, 1], [0.25, 0.95]);
  const coreOpacity = useTransform(intensity, [0, 1], [0.06, 0.5]);
  const coreScale = useTransform(intensity, [0, 1], [0.75, 1.35]);
  const royalMix = useTransform(hue, [0, 1], [0.28, 0.85]);

  const vignetteStyle = useMotionTemplate`radial-gradient(circle at 50% 46%, transparent 26%, rgba(1,3,10,${vignette}) 100%)`;
  const washBackground = useMotionTemplate`radial-gradient(60% 55% at 50% 50%, rgba(var(--rgb-royal) / ${royalMix}) 0%, rgba(6,26,64,0.35) 42%, transparent 74%)`;

  const starCount = useMemo(() => Math.round(48 * quality.particleScale), [quality.particleScale]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Base night — never animated, so there is always a floor colour. */}
      <div className="absolute inset-0 bg-[var(--night)]" />

      {/* Deep horizon gradient gives the room a top and a bottom. */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, #01030a 0%, #030b1e 38%, #041329 62%, #01050f 100%)",
        }}
      />

      {/* Wide light wash following the scene's glow position. */}
      <motion.div
        className="absolute h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{ left: glowLeft, top: glowTop, opacity: washOpacity, background: washBackground }}
      />

      {/* Tight cyan core — the "light source" of each scene. */}
      <motion.div
        className="absolute h-[52vmax] w-[52vmax] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
        style={{
          left: glowLeft,
          top: glowTop,
          opacity: coreOpacity,
          scale: coreScale,
          background:
            "radial-gradient(circle, rgba(var(--rgb-glow) / 0.6) 0%, rgba(var(--rgb-electric) / 0.28) 34%, transparent 68%)",
        }}
      />

      <Starfield count={starCount} />
      <AmbientParticles density={target.density} />

      {/* Vignette last, so it sits over the light and keeps edges quiet. */}
      <motion.div className="absolute inset-0" style={{ background: vignetteStyle }} />

      {/* Fine grain breaks up the gradients — the difference between a
          "premium" surface and a flat CSS blur. */}
      <div
        className="absolute inset-0 opacity-[0.055] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
          backgroundSize: "140px 140px",
        }}
      />
    </div>
  );
});

/** Static distant stars. Cheap, and they anchor the depth of the room. */
const Starfield = memo(function Starfield({ count }: { count: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Deterministic pseudo-random keeps the sky identical across replays.
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const b = Math.sin(i * 78.233) * 12345.6789;
        const c = Math.sin(i * 39.425) * 24634.6345;
        return {
          left: `${(a - Math.floor(a)) * 100}%`,
          top: `${(b - Math.floor(b)) * 92}%`,
          size: 0.8 + (c - Math.floor(c)) * 1.4,
          opacity: 0.16 + (c - Math.floor(c)) * 0.42,
          delay: (a - Math.floor(a)) * 6,
        };
      }),
    [count],
  );

  return (
    <div className="absolute inset-0">
      {stars.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[var(--ice)]"
          style={
            {
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              // Each star twinkles around its own resting opacity rather than a
              // shared constant, which is what keeps the sky from pulsing as one.
              ["--o" as string]: star.opacity,
              opacity: star.opacity,
              animation: `twinkle ${5 + (i % 5)}s var(--ease-soft) ${star.delay}s infinite`,
            } as CSSProperties
          }
        />
      ))}
      <style>{`@keyframes twinkle{0%,100%{opacity:var(--o,0.2)}50%{opacity:calc(var(--o,0.2) * 2.6 + 0.12)}}`}</style>
    </div>
  );
});
