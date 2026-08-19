import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { CakeModel } from "./CakeModel";
import { Candle } from "./Candle";
import { CAKE_TOP_Y, candlePlacements } from "./cakeGeometry";
import type { QualityTier } from "@/hooks/useQuality";

interface Props {
  candleCount: number;
  /** `performance.now()` stamp of the blow; null while the candles are lit. */
  blownAt: number | null;
  /** Delay between consecutive candles going out. */
  staggerMs: number;
  tier: QualityTier;
  reducedMotion: boolean;
}

const REVEAL_MS = 2400;

/** The world-space box the camera has to keep entirely on screen. */
const FRAME = {
  // The stand is the widest part of the piece at 4.7 units across.
  width: 4.75,
  height: 4.3,
  // Aiming slightly above the cake's centre pushes it down the frame, which
  // is what leaves room for the prompt and the two buttons underneath.
  lookAtY: 0.34,
  margin: 1.05,
} as const;

/**
 * The lit stage the cake sits on.
 *
 * The important decision here is that the candles do not each own a light.
 * Eight point lights would be the obvious translation of "eight flames" and
 * would also be the thing that drops a mid-range phone to 20 fps. Instead one
 * warm light sits at the centre of the ring and its intensity is driven by how
 * many flames are still alive — visually indistinguishable, and it costs one
 * light instead of eight.
 */
export function CakeStage({ candleCount, blownAt, staggerMs, tier, reducedMotion }: Props) {
  const group = useRef<THREE.Group>(null);
  const candleLight = useRef<THREE.PointLight>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const fillLight = useRef<THREE.HemisphereLight>(null);

  const mountedAt = useRef(performance.now());
  const { size, camera } = useThree();

  const placements = useMemo(() => candlePlacements(candleCount), [candleCount]);
  const detail = tier !== "low";

  /**
   * The order the flames go out in, left to right.
   *
   * The gust on top of the canvas sweeps that way, so extinguishing by ring
   * index would look wrong — the far side of the cake would go dark before the
   * wind reached it. Ranking by world-space x makes the two agree, and that
   * agreement is the whole reason the moment reads as cause and effect.
   */
  const extinguishRank = useMemo(() => {
    const order = placements
      .map((placement, index) => ({ index, x: placement.x }))
      .sort((a, b) => a.x - b.x);
    const rank = new Array<number>(placements.length);
    order.forEach((entry, position) => {
      rank[entry.index] = position;
    });
    return rank;
  }, [placements]);

  /**
   * Frame the cake rather than shrink it.
   *
   * A phone in portrait is the hard case: the cake stand is ~4.6 units wide
   * and the whole piece only ~4 units tall, so a distance chosen to fit the
   * height leaves the stand hanging out past both edges. The distance is
   * therefore solved for width *and* height and the larger one wins — which is
   * what keeps the cake whole from a 360 px phone to a 1920 px desktop.
   */
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const perspective = camera as THREE.PerspectiveCamera;
    const halfFov = (perspective.fov * Math.PI) / 360;

    const forHeight = FRAME.height / 2 / Math.tan(halfFov);
    const forWidth = FRAME.width / 2 / (Math.tan(halfFov) * aspect);
    const distance = Math.max(forHeight, forWidth) * FRAME.margin;

    // Elevation is a legibility decision as much as a compositional one: too
    // low and the far candles hide behind the near ones, too high and it stops
    // feeling like a cake on a table.
    const elevation = aspect < 0.8 ? 0.38 : 0.42;
    perspective.position.set(0, distance * elevation, distance * Math.sqrt(1 - elevation ** 2));
    perspective.lookAt(0, FRAME.lookAtY, 0);
    perspective.updateProjectionMatrix();
  }, [size.width, size.height, camera]);

  useFrame(({ clock }) => {
    const now = performance.now();

    // ── Reveal: the cake rises out of the dark ──────────────────────────
    const revealT = reducedMotion ? 1 : Math.min(1, (now - mountedAt.current) / REVEAL_MS);
    // easeOutCubic
    const reveal = 1 - Math.pow(1 - revealT, 3);

    if (group.current) {
      group.current.position.y = -1.1 + reveal * 1.1;
      const scale = 0.9 + reveal * 0.1;
      group.current.scale.setScalar(scale);
      // A very slow drift keeps the object alive without stealing focus.
      if (!reducedMotion) {
        group.current.rotation.y = Math.sin(clock.elapsedTime * 0.12) * 0.055;
      }
    }

    if (keyLight.current) keyLight.current.intensity = 0.95 * reveal;
    if (rimLight.current) rimLight.current.intensity = 5.4 * reveal;
    if (fillLight.current) fillLight.current.intensity = 0.22 * reveal;

    // ── The candle glow, driven by how many flames survive ──────────────
    const light = candleLight.current;
    if (!light) return;

    let alive = placements.length;
    if (blownAt !== null) {
      alive = placements.reduce((count, _, index) => {
        const out = blownAt + extinguishRank[index] * staggerMs + 380;
        return now >= out ? count - 1 : count;
      }, placements.length);
    }

    const fraction = alive / placements.length;
    const flicker =
      1 + Math.sin(clock.elapsedTime * 11) * 0.07 + Math.sin(clock.elapsedTime * 23) * 0.03;
    const target = fraction * 3.1 * flicker * reveal;
    // Ease toward the target so the room dims rather than snapping dark.
    light.intensity += (target - light.intensity) * 0.14;
  });

  return (
    <>
      {/* Cool ambient: the room is blue, the flames are not. */}
      <ambientLight intensity={0.17} color="#7fa9de" />
      <hemisphereLight ref={fillLight} args={["#9fc7ef", "#020617", 0.22]} />

      <directionalLight
        ref={keyLight}
        position={[3.4, 6.2, 4.2]}
        intensity={0.95}
        color="#cfe3ff"
        castShadow={detail}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0012}
        shadow-camera-near={1}
        shadow-camera-far={20}
      />

      {/* Cyan rim from behind separates the cake from the background. */}
      <pointLight
        ref={rimLight}
        position={[-4.2, 2.4, -3.6]}
        intensity={5.4}
        color="#38bdf8"
        distance={18}
        decay={2}
      />

      {/* The shared warm glow standing in for every flame. */}
      <pointLight
        ref={candleLight}
        position={[0, CAKE_TOP_Y + 0.55, 0]}
        intensity={2.6}
        color="#ffc46b"
        distance={7}
        decay={2}
      />

      <group ref={group}>
        <CakeModel detail={detail} />

        {placements.map((placement, index) => (
          <Candle
            key={index}
            index={index}
            position={[placement.x, CAKE_TOP_Y, placement.z]}
            extinguishAt={blownAt === null ? null : blownAt + extinguishRank[index] * staggerMs}
            detail={detail}
          />
        ))}
      </group>

      {detail && (
        <ContactShadows
          position={[0, -1.62, 0]}
          opacity={0.55}
          scale={11}
          blur={2.6}
          far={4}
          resolution={512}
          color="#01030a"
        />
      )}

      {/* Touchable, but never able to break the framing. */}
      <OrbitControls
        makeDefault
        target={[0, FRAME.lookAtY, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.42}
        minPolarAngle={Math.PI / 3.6}
        maxPolarAngle={Math.PI / 2.05}
        minAzimuthAngle={-0.7}
        maxAzimuthAngle={0.7}
        enabled={!reducedMotion}
      />
    </>
  );
}
