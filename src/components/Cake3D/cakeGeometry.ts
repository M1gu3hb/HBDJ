import * as THREE from "three";

/** Shared dimensions, so the tiers, drips and candles always agree. */
export const CAKE = {
  standRadius: 2.35,
  standY: -1.05,
  bottom: { radius: 1.9, height: 0.92, y: -0.45 },
  top: { radius: 1.32, height: 0.78, y: 0.4 },
  candleRingRadius: 0.82,
} as const;

/** Top surface of the upper tier — where the candles stand. */
export const CAKE_TOP_Y = CAKE.top.y + CAKE.top.height / 2;

export const PALETTE = {
  frosting: "#e8f3ff",
  frostingDeep: "#bcd9f2",
  sponge: "#123a7a",
  navy: "#0b2a5c",
  royal: "#12409a",
  drip: "#f2f9ff",
  metal: "#8fa8c8",
  sprinkleA: "#38bdf8",
  sprinkleB: "#dbeafe",
  flameCore: "#fff8e2",
  flameOuter: "#ffb347",
} as const;

/**
 * A soft radial puff, generated once and reused by every candle's smoke.
 * Cheaper and sharper than shipping a PNG, and it can be tinted freely.
 */
let smokeTexture: THREE.Texture | null = null;

export function getSmokeTexture(): THREE.Texture {
  if (smokeTexture) return smokeTexture;

  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(226,238,252,0.55)");
    gradient.addColorStop(0.45, "rgba(190,212,236,0.24)");
    gradient.addColorStop(1, "rgba(190,212,236,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  smokeTexture = new THREE.CanvasTexture(canvas);
  smokeTexture.needsUpdate = true;
  return smokeTexture;
}

/** Deterministic pseudo-random so the cake decoration is identical on replay. */
export function seeded(index: number, salt = 1): number {
  const value = Math.sin(index * 12.9898 * salt + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export interface CandlePlacement {
  x: number;
  z: number;
  angle: number;
}

export function candlePlacements(count: number): CandlePlacement[] {
  const safeCount = Math.max(1, Math.min(24, Math.round(count)));
  // A single candle sits centred; any more form a ring.
  if (safeCount === 1) return [{ x: 0, z: 0, angle: 0 }];

  return Array.from({ length: safeCount }, (_, i) => {
    const angle = (Math.PI * 2 * i) / safeCount;
    return {
      x: Math.cos(angle) * CAKE.candleRingRadius,
      z: Math.sin(angle) * CAKE.candleRingRadius,
      angle,
    };
  });
}
