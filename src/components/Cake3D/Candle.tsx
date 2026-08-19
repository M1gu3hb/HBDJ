import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PALETTE, getSmokeTexture, seeded } from "./cakeGeometry";

interface Props {
  index: number;
  position: [number, number, number];
  /** `performance.now()` stamp when this candle should start going out. */
  extinguishAt: number | null;
  detail: boolean;
}

const CANDLE_HEIGHT = 0.62;
const EXTINGUISH_MS = 640;
const SMOKE_MS = 2600;

/**
 * One candle: body, wick, two-cone flame and its trail of smoke.
 *
 * The extinguish is a small piece of physics rather than a disappearance —
 * the flame leans away from the breath, wavers, shrinks, dims and only then
 * releases smoke. Every candle has its own flicker phase and its own lean
 * direction, so a stagger across the ring reads as one gust travelling over
 * the cake.
 *
 * All of it runs inside `useFrame` off a timestamp: no React state changes at
 * 60 fps, so extinguishing eight candles costs nothing in re-renders.
 */
export function Candle({ index, position, extinguishAt, detail }: Props) {
  const flameGroup = useRef<THREE.Group>(null);
  const innerFlame = useRef<THREE.Mesh>(null);
  const outerMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const smokeRef = useRef<THREE.Sprite>(null);
  const smokeMaterial = useRef<THREE.SpriteMaterial>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const haloMaterial = useRef<THREE.SpriteMaterial>(null);

  const smokeMap = useMemo(() => getSmokeTexture(), []);

  // Per-candle character — every flame moves to its own rhythm.
  const character = useMemo(() => {
    const r1 = seeded(index, 1);
    const r2 = seeded(index, 2.7);
    const r3 = seeded(index, 5.1);
    return {
      phase: r1 * Math.PI * 2,
      speed: 9 + r2 * 7,
      sway: 0.6 + r3 * 0.8,
      scale: 0.9 + r2 * 0.22,
      // Which way this flame is pushed when the breath arrives.
      leanDirection: r3 > 0.5 ? 1 : -1,
      leanBias: 0.5 + r1 * 0.7,
    };
  }, [index]);

  useFrame(({ clock }) => {
    const group = flameGroup.current;
    if (!group) return;

    const time = clock.elapsedTime;
    const now = performance.now();

    // ── Still burning ────────────────────────────────────────────────────
    if (extinguishAt === null || now < extinguishAt) {
      group.visible = true;
      const flicker = Math.sin(time * character.speed + character.phase);
      const wobble = Math.sin(time * character.speed * 0.43 + character.phase * 1.7);

      group.scale.set(
        character.scale * (1 + flicker * 0.06),
        character.scale * (1 + wobble * 0.13),
        character.scale * (1 + flicker * 0.06),
      );
      group.position.x = wobble * 0.012 * character.sway;
      group.rotation.z = flicker * 0.07 * character.sway;

      if (outerMaterial.current) outerMaterial.current.opacity = 0.5 + wobble * 0.12;
      if (innerFlame.current) innerFlame.current.scale.setScalar(1 + flicker * 0.08);
      if (haloMaterial.current) haloMaterial.current.opacity = 0.7 + flicker * 0.18;

      if (smokeMaterial.current) smokeMaterial.current.opacity = 0;
      return;
    }

    // ── Going out ────────────────────────────────────────────────────────
    const elapsed = now - extinguishAt;
    const t = Math.min(1, elapsed / EXTINGUISH_MS);

    if (t < 1) {
      // Lean hard, waver, then collapse.
      const lean = Math.sin(t * Math.PI) * 1.15 * character.leanDirection * character.leanBias;
      const waver = Math.sin(t * Math.PI * 6) * (1 - t) * 0.22;
      const shrink = Math.max(0, 1 - t * t * 1.15);

      group.visible = true;
      group.rotation.z = lean + waver;
      group.position.x = Math.sin(lean) * 0.06;
      group.scale.set(
        character.scale * shrink * (1 + waver),
        character.scale * shrink,
        character.scale * shrink,
      );
      if (outerMaterial.current) outerMaterial.current.opacity = 0.55 * shrink;
      if (haloMaterial.current) haloMaterial.current.opacity = 0.8 * shrink;
    } else {
      group.visible = false;
    }

    // ── Smoke ────────────────────────────────────────────────────────────
    const sprite = smokeRef.current;
    const material = smokeMaterial.current;
    if (!sprite || !material) return;

    const smokeElapsed = elapsed - EXTINGUISH_MS * 0.55;
    if (smokeElapsed <= 0 || smokeElapsed > SMOKE_MS) {
      material.opacity = 0;
      return;
    }

    const s = smokeElapsed / SMOKE_MS;
    sprite.position.y = CANDLE_HEIGHT + 0.16 + s * 0.85;
    sprite.position.x = Math.sin(s * 5 + character.phase) * 0.09 * s;
    const spread = 0.1 + s * 0.4;
    sprite.scale.set(spread, spread, 1);
    // Rise in, drift out.
    material.opacity = Math.sin(s * Math.PI) * 0.5;
  });

  return (
    <group position={position}>
      {/* Body — a slim taper, not a birthday-party stub. */}
      <mesh castShadow position={[0, CANDLE_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.042, 0.05, CANDLE_HEIGHT, detail ? 14 : 8]} />
        <meshStandardMaterial color={PALETTE.frosting} roughness={0.55} metalness={0.02} />
      </mesh>

      {/* A single navy band keeps it in the palette without stripes. */}
      <mesh position={[0, CANDLE_HEIGHT * 0.34, 0]}>
        <cylinderGeometry args={[0.047, 0.05, 0.08, detail ? 14 : 8]} />
        <meshStandardMaterial color={PALETTE.royal} roughness={0.4} />
      </mesh>

      <mesh position={[0, CANDLE_HEIGHT + 0.035, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />
        <meshStandardMaterial color="#1b2536" roughness={0.9} />
      </mesh>

      {/* Flame. Warm against all that blue — which is exactly why the eye
          goes straight to it. */}
      <group ref={flameGroup} position={[0, CANDLE_HEIGHT + 0.12, 0]}>
        <mesh ref={innerFlame}>
          <coneGeometry args={[0.032, 0.13, 8]} />
          <meshBasicMaterial color={PALETTE.flameCore} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <coneGeometry args={[0.062, 0.25, 10]} />
          <meshBasicMaterial
            ref={outerMaterial}
            color={PALETTE.flameOuter}
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* A wide, very faint halo. Without it the cones read as hard gold
            triangles instead of light. */}
        <sprite ref={haloRef} position={[0, 0.06, 0]} scale={[0.42, 0.42, 1]}>
          <spriteMaterial
            ref={haloMaterial}
            map={smokeMap}
            color={PALETTE.flameOuter}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      </group>

      <sprite ref={smokeRef} position={[0, CANDLE_HEIGHT + 0.16, 0]} scale={[0.1, 0.1, 1]}>
        <spriteMaterial
          ref={smokeMaterial}
          map={smokeMap}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export { EXTINGUISH_MS };
