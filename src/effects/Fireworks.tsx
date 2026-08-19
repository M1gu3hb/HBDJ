import { useEffect, useRef } from "react";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  /** Change this to launch a fresh volley. 0 means idle. */
  runKey: number;
  /**
   * `celebration` is the full display. `wish` is the small, warm burst that
   * rises from the cake the moment the candles go out — fewer shells, launched
   * from the centre, carrying the colour of the flames upward.
   */
  mode?: "celebration" | "wish";
}

interface Shell {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  trail: Array<{ x: number; y: number; alpha: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
  drag: number;
}

interface Flash {
  x: number;
  y: number;
  radius: number;
  life: number;
  color: string;
}

/** Blue identity, held even at the loudest moment of the story. */
const PALETTE = ["#e0f2fe", "#38bdf8", "#7dd3fc", "#2563eb", "#c7d2e4", "#ffffff", "#93c5fd"];

/** The wish keeps the candlelight in it — warm gold fading into the blue. */
const WISH_PALETTE = ["#ffd9a0", "#ffc46b", "#fff3d6", "#e0f2fe", "#7dd3fc", "#ffffff"];

/**
 * Canvas fireworks: shells, sparks and the flash of the burst.
 *
 * Adapted from Birthday Bloom's `PremiumFireworks` — the shell/trail/spark
 * model and the additive `lighter` composite are theirs, and they are the
 * right answer. What changed: the palette is the project's blue instead of a
 * rainbow, the launch schedule is driven by the device quality tier, and the
 * run ends deterministically so the celebration can decay into the letter
 * rather than looping forever.
 */
export function Fireworks({ runKey, mode = "celebration" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quality = useQuality();

  useEffect(() => {
    if (!runKey || quality.reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const isWish = mode === "wish";
    const palette = isWish ? WISH_PALETTE : PALETTE;

    const scale = quality.particleScale;
    const maxLaunches = isWish
      ? Math.max(3, Math.round(5 * scale))
      : Math.max(5, Math.round(16 * scale));
    const sparksPerBurst = isWish
      ? Math.max(20, Math.round(54 * scale))
      : Math.max(24, Math.round(78 * scale));
    const launchWindow = isWish ? 1400 : 4200;
    const tailDuration = isWish ? 2000 : 2600;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf = 0;
    let launchTimer = 0;
    let launched = 0;
    let running = true;
    let last = performance.now();
    const startedAt = performance.now();

    const shells: Shell[] = [];
    const sparks: Spark[] = [];
    const flashes: Flash[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pick = () => palette[Math.floor(Math.random() * palette.length)];

    const launch = () => {
      if (!running || launched >= maxLaunches) return;

      // The wish rises from the cake itself; the celebration fills the sky.
      const lanes = isWish ? [0.5, 0.42, 0.58, 0.47, 0.53] : [0.14, 0.32, 0.5, 0.68, 0.86];
      const jitter = isWish ? 40 : 60;
      const x = lanes[launched % lanes.length] * width + (Math.random() - 0.5) * jitter;
      const targetY = isWish
        ? height * (0.16 + Math.random() * 0.2)
        : height * (0.14 + Math.random() * 0.34);
      const speed = isWish ? 9.5 + Math.random() * 1.6 : 10 + Math.random() * 2.5;

      shells.push({
        x,
        // The wish starts at the cake, not below the frame.
        y: isWish ? height * 0.62 : height + 20,
        targetY,
        vx: (Math.random() - 0.5) * (isWish ? 0.9 : 1.6),
        vy: -speed,
        color: pick(),
        trail: [],
      });

      launched += 1;
      // Dense opening volley, then it thins out on its own.
      const gap = isWish
        ? 240 + Math.random() * 220
        : 160 + (launched / maxLaunches) * 420 + Math.random() * 140;
      launchTimer = window.setTimeout(launch, gap);
    };

    const burst = (shell: Shell) => {
      flashes.push({ x: shell.x, y: shell.y, radius: 16, life: 1, color: shell.color });
      for (let i = 0; i < sparksPerBurst; i += 1) {
        const angle = (Math.PI * 2 * i) / sparksPerBurst + Math.random() * 0.15;
        const speed = 1.6 + Math.random() * 5.4;
        sparks.push({
          x: shell.x,
          y: shell.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: Math.random() > 0.28 ? shell.color : pick(),
          life: 1,
          maxLife: 52 + Math.random() * 38,
          size: 1.1 + Math.random() * 2.2,
          gravity: 0.032 + Math.random() * 0.024,
          drag: 0.982 + Math.random() * 0.011,
        });
      }
    };

    const draw = (now: number) => {
      const delta = Math.min(32, now - last) / 16.67;
      last = now;

      // Fade the previous frame toward *transparent* rather than painting a
      // translucent black over it. Painting black would work on an opaque
      // page, but this canvas sits in its own stacking context above the
      // ambient world — a few frames of accumulated black and the entire
      // celebration would happen against a dead flat backdrop.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = shells.length - 1; i >= 0; i -= 1) {
        const shell = shells[i];
        shell.trail.push({ x: shell.x, y: shell.y, alpha: 1 });
        if (shell.trail.length > 10) shell.trail.shift();

        shell.x += shell.vx * delta;
        shell.y += shell.vy * delta;
        shell.vy += 0.06 * delta;

        ctx.strokeStyle = shell.color;
        shell.trail.forEach((point, index) => {
          point.alpha *= 0.88;
          ctx.globalAlpha = point.alpha * 0.65;
          ctx.lineWidth = Math.max(1, index / 3);
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
          ctx.lineTo(shell.x, shell.y);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        ctx.fillStyle = shell.color;
        ctx.beginPath();
        ctx.arc(shell.x, shell.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (shell.y <= shell.targetY || shell.vy >= 0) {
          burst(shell);
          shells.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.vx *= spark.drag;
        spark.vy = spark.vy * spark.drag + spark.gravity * delta;
        spark.x += spark.vx * delta;
        spark.y += spark.vy * delta;
        spark.maxLife -= delta;
        spark.life = Math.max(0, spark.maxLife / 86);

        ctx.globalAlpha = spark.life;
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
        ctx.fill();

        if (spark.life <= 0 || spark.y > height + 40) sparks.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const flash = flashes[i];
        const gradient = ctx.createRadialGradient(
          flash.x,
          flash.y,
          0,
          flash.x,
          flash.y,
          flash.radius * 5,
        );
        gradient.addColorStop(0, `rgba(255,255,255,${flash.life * 0.85})`);
        gradient.addColorStop(
          0.24,
          isWish
            ? `rgba(255,196,107,${flash.life * 0.45})`
            : `rgba(56,189,248,${flash.life * 0.45})`,
        );
        gradient.addColorStop(1, isWish ? "rgba(255,196,107,0)" : "rgba(56,189,248,0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(flash.x, flash.y, flash.radius * 5, 0, Math.PI * 2);
        ctx.fill();

        flash.radius += 5.5 * delta;
        flash.life -= 0.05 * delta;
        if (flash.life <= 0) flashes.splice(i, 1);
      }

      const elapsed = now - startedAt;
      const finished =
        elapsed > launchWindow + tailDuration &&
        shells.length === 0 &&
        sparks.length === 0 &&
        flashes.length === 0;

      if (finished) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        running = false;
        return;
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    ctx.clearRect(0, 0, width, height);
    launch();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      running = false;
      window.clearTimeout(launchTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      shells.length = 0;
      sparks.length = 0;
      flashes.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [runKey, mode, quality.particleScale, quality.reducedMotion]);

  return (
    <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
  );
}
