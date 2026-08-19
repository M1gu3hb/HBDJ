import { useEffect, useRef } from "react";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  /** Change to a fresh value to launch a gust. 0 means idle. */
  runKey: number;
}

interface Streak {
  /** 0–1 across the viewport width. */
  x: number;
  y: number;
  speed: number;
  length: number;
  thickness: number;
  alpha: number;
  /** Vertical wander, so the gust curls instead of moving in straight lines. */
  wave: number;
  wavePhase: number;
  delay: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  delay: number;
}

const DURATION = 1500;

/**
 * The breath that puts the candles out.
 *
 * Air is invisible, so the gust is drawn the way film draws wind: fast
 * tapered streaks of light sweeping across the frame, curling slightly as they
 * travel, with a few motes caught up and carried along. It sweeps left to
 * right, and the candles are extinguished in that same order, so the flames
 * read as reacting to something that passed over them rather than simply
 * switching off.
 */
export function WindGust({ runKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quality = useQuality();

  useEffect(() => {
    if (!runKey) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const scale = quality.particleScale;
    const streakCount = quality.reducedMotion ? 6 : Math.max(10, Math.round(26 * scale));
    const moteCount = quality.reducedMotion ? 0 : Math.max(6, Math.round(22 * scale));

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf = 0;
    const started = performance.now();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    // Concentrated around the candles (upper third) but not perfectly uniform.
    const bandCentre = 0.36;
    const streaks: Streak[] = Array.from({ length: streakCount }, () => {
      const spread = Math.pow(Math.random(), 0.7) * (Math.random() > 0.5 ? 1 : -1);
      return {
        x: rand(-0.45, -0.02),
        y: bandCentre + spread * 0.3,
        speed: rand(0.85, 1.9),
        length: rand(0.1, 0.34),
        thickness: rand(0.7, 2.4),
        alpha: rand(0.16, 0.62),
        wave: rand(0.004, 0.018),
        wavePhase: rand(0, Math.PI * 2),
        delay: rand(0, 0.32),
      };
    });

    const motes: Mote[] = Array.from({ length: moteCount }, () => ({
      x: rand(-0.2, 0.05),
      y: bandCentre + rand(-0.22, 0.22),
      vx: rand(0.8, 1.7),
      vy: rand(-0.12, 0.06),
      size: rand(0.8, 2.4),
      life: rand(0.6, 1),
      delay: rand(0, 0.4),
    }));

    const draw = (now: number) => {
      const elapsed = now - started;
      const t = elapsed / DURATION;

      ctx.clearRect(0, 0, width, height);

      if (t >= 1) {
        raf = 0;
        return;
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const streak of streaks) {
        const local = (t - streak.delay) / (1 - streak.delay);
        if (local <= 0 || local >= 1) continue;

        // Fast in, easing out — a gust arrives quickly and dissipates.
        const eased = 1 - Math.pow(1 - local, 2.2);
        const headX = (streak.x + eased * streak.speed * 1.45) * width;
        const tailX = headX - streak.length * width;
        const wobble = Math.sin(local * Math.PI * 2.2 + streak.wavePhase) * streak.wave * height;
        const y = streak.y * height + wobble;
        // Fade in and out so nothing pops on or off.
        const fade = Math.sin(local * Math.PI);

        const gradient = ctx.createLinearGradient(tailX, y, headX, y);
        gradient.addColorStop(0, "rgba(224,242,254,0)");
        gradient.addColorStop(0.55, `rgba(186,224,252,${streak.alpha * fade * 0.55})`);
        gradient.addColorStop(1, `rgba(255,255,255,${streak.alpha * fade})`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = streak.thickness;
        ctx.beginPath();
        ctx.moveTo(tailX, y);
        // A gentle curve reads as air, a straight line reads as a laser.
        ctx.quadraticCurveTo((tailX + headX) / 2, y - wobble * 0.6, headX, y);
        ctx.stroke();
      }

      for (const mote of motes) {
        const local = (t - mote.delay) / (1 - mote.delay);
        if (local <= 0 || local >= 1) continue;
        const eased = 1 - Math.pow(1 - local, 2);
        const x = (mote.x + eased * mote.vx * 1.5) * width;
        const y = (mote.y + eased * mote.vy) * height + Math.sin(local * 9 + mote.x * 10) * 8;
        const fade = Math.sin(local * Math.PI) * mote.life;

        ctx.fillStyle = `rgba(224,242,254,${fade * 0.75})`;
        ctx.beginPath();
        ctx.arc(x, y, mote.size, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [runKey, quality.particleScale, quality.reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    />
  );
}
