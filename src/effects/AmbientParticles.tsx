import { memo, useEffect, useRef } from "react";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  /** 0 = off, 1 = the busiest a scene ever gets. */
  density: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

const BASE_COUNT = 34;

/**
 * Slow drifting motes of light on a single canvas.
 *
 * A canvas rather than DOM nodes on purpose: at this count, animated
 * box-shadows or blurred divs cost far more than one 2D context, and this has
 * to stay smooth on a mid-range phone while WebGL runs in the cake scene.
 */
export const AmbientParticles = memo(function AmbientParticles({ density }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const densityRef = useRef(density);
  densityRef.current = density;

  const quality = useQuality();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const count = Math.max(0, Math.round(BASE_COUNT * quality.particleScale));
    if (count === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const motes: Mote[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.09,
      vy: -0.05 - Math.random() * 0.13,
      radius: 0.7 + Math.random() * 1.9,
      alpha: 0.14 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    }));

    const speed = quality.reducedMotion ? 0.25 : 1;

    const draw = (now: number) => {
      const delta = Math.min(34, now - last) / 16.67;
      last = now;
      ctx.clearRect(0, 0, width, height);

      const visible = densityRef.current;
      if (visible > 0.001) {
        const shown = Math.round(motes.length * Math.min(1, visible));
        for (let i = 0; i < shown; i += 1) {
          const mote = motes[i];
          mote.x += mote.vx * delta * speed;
          mote.y += mote.vy * delta * speed;
          mote.phase += 0.012 * delta;

          if (mote.y < -12) {
            mote.y = height + 12;
            mote.x = Math.random() * width;
          }
          if (mote.x < -12) mote.x = width + 12;
          if (mote.x > width + 12) mote.x = -12;

          const twinkle = 0.62 + Math.sin(mote.phase) * 0.38;
          const alpha = mote.alpha * twinkle * Math.min(1, visible);

          const gradient = ctx.createRadialGradient(
            mote.x,
            mote.y,
            0,
            mote.x,
            mote.y,
            mote.radius * 4,
          );
          gradient.addColorStop(0, `rgba(224,242,254,${alpha})`);
          gradient.addColorStop(0.4, `rgba(56,189,248,${alpha * 0.5})`);
          gradient.addColorStop(1, "rgba(56,189,248,0)");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(mote.x, mote.y, mote.radius * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [quality.particleScale, quality.reducedMotion]);

  return <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />;
});
