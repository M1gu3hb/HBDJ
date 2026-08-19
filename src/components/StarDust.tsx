import { memo, useEffect, useRef } from "react";
import { useQuality } from "@/hooks/useQuality";

/**
 * The faint sky the constellation sits in.
 *
 * A real constellation is never five dots on an empty background — it is five
 * bright stars picked out of hundreds of faint ones. This draws those hundreds:
 * varied magnitudes, warm and cool tints, each twinkling on its own clock, with
 * the brightest few given tiny diffraction spikes so they read as stars rather
 * than pixels.
 *
 * One canvas rather than hundreds of DOM nodes — at this density it is the only
 * option that stays smooth on a phone.
 */
export const StarDust = memo(function StarDust() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quality = useQuality();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const count = Math.max(45, Math.round(190 * quality.particleScale));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let raf = 0;

    // Deterministic, so the sky is identical every time the scene is replayed.
    const random = (seed: number) => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };

    const stars = Array.from({ length: count }, (_, i) => {
      const magnitude = Math.pow(random(i * 1.7), 2.4);
      return {
        // Kept in normalised space so a resize never rebuilds the sky.
        nx: random(i * 3.1),
        ny: random(i * 5.9),
        radius: 0.35 + magnitude * 1.5,
        base: 0.12 + magnitude * 0.72,
        // A cool sky with a few warm stars is what stops it looking monochrome.
        warm: random(i * 9.3) > 0.82,
        speed: 0.4 + random(i * 7.7) * 1.5,
        phase: random(i * 11.3) * Math.PI * 2,
        spikes: magnitude > 0.62,
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const time = now / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const star of stars) {
        const x = star.nx * width;
        const y = star.ny * height;
        const twinkle = quality.reducedMotion
          ? 0.85
          : 0.6 + Math.sin(time * star.speed + star.phase) * 0.4;
        const alpha = star.base * twinkle;
        if (alpha <= 0.01) continue;

        const tint = star.warm ? "255,236,204" : "214,238,255";

        // Soft halo.
        const halo = ctx.createRadialGradient(x, y, 0, x, y, star.radius * 6);
        halo.addColorStop(0, `rgba(${tint},${alpha * 0.55})`);
        halo.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, star.radius * 6, 0, Math.PI * 2);
        ctx.fill();

        // Core.
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, star.radius, 0, Math.PI * 2);
        ctx.fill();

        // Diffraction spikes on the brightest handful only.
        if (star.spikes) {
          const reach = star.radius * 7 * twinkle;
          ctx.strokeStyle = `rgba(${tint},${alpha * 0.5})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(x - reach, y);
          ctx.lineTo(x + reach, y);
          ctx.moveTo(x, y - reach);
          ctx.lineTo(x, y + reach);
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [quality.particleScale, quality.reducedMotion]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
});
