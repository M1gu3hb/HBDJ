import { useMemo } from "react";
import * as THREE from "three";
import { Instance, Instances } from "@react-three/drei";
import { CAKE, CAKE_TOP_Y, PALETTE, seeded } from "./cakeGeometry";

interface Props {
  /** High-detail geometry is dropped on weak devices. */
  detail: boolean;
}

/**
 * The cake itself: stand, two tiers, drips, rosettes and sprinkles.
 *
 * Built from primitives rather than an imported model so it weighs nothing,
 * needs no loader and can be recoloured from one palette. The direction is
 * deliberately grown-up — an iced blue-white cake with navy banding and a
 * pewter stand, not a party cake with rainbow trim.
 */
export function CakeModel({ detail }: Props) {
  const segments = detail ? 64 : 32;

  return (
    <group>
      <CakeStand segments={segments} />

      {/* ── Bottom tier ─────────────────────────────────────────────────── */}
      <mesh castShadow receiveShadow position={[0, CAKE.bottom.y, 0]}>
        <cylinderGeometry
          args={[CAKE.bottom.radius, CAKE.bottom.radius * 1.02, CAKE.bottom.height, segments]}
        />
        <meshPhysicalMaterial
          color={PALETTE.frosting}
          roughness={0.42}
          clearcoat={0.55}
          clearcoatRoughness={0.35}
          sheen={0.4}
          sheenColor={new THREE.Color(PALETTE.frostingDeep)}
        />
      </mesh>

      {/* Navy band around the base — the one strong accent on the piece. */}
      <mesh position={[0, CAKE.bottom.y - CAKE.bottom.height * 0.28, 0]}>
        <cylinderGeometry
          args={[
            CAKE.bottom.radius * 1.012,
            CAKE.bottom.radius * 1.026,
            CAKE.bottom.height * 0.2,
            segments,
          ]}
        />
        <meshStandardMaterial color={PALETTE.navy} roughness={0.35} metalness={0.15} />
      </mesh>

      {/* ── Top tier ────────────────────────────────────────────────────── */}
      <mesh castShadow receiveShadow position={[0, CAKE.top.y, 0]}>
        <cylinderGeometry
          args={[CAKE.top.radius, CAKE.top.radius * 1.02, CAKE.top.height, segments]}
        />
        <meshPhysicalMaterial
          color={PALETTE.frosting}
          roughness={0.4}
          clearcoat={0.6}
          clearcoatRoughness={0.3}
          sheen={0.45}
          sheenColor={new THREE.Color(PALETTE.frostingDeep)}
        />
      </mesh>

      {/* Glazed top surface — where the light actually catches. */}
      <mesh position={[0, CAKE_TOP_Y + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[CAKE.top.radius * 0.995, segments]} />
        <meshPhysicalMaterial
          color={PALETTE.drip}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      <Drips detail={detail} />
      <Rosettes
        radius={CAKE.bottom.radius}
        y={CAKE.bottom.y + CAKE.bottom.height / 2 - 0.02}
        count={detail ? 26 : 16}
      />
      <Rosettes
        radius={CAKE.top.radius}
        y={CAKE.top.y - CAKE.top.height / 2 + 0.04}
        count={detail ? 18 : 12}
        scale={0.82}
      />
      {detail && <Sprinkles />}
    </group>
  );
}

function CakeStand({ segments }: { segments: number }) {
  return (
    <group position={[0, CAKE.standY, 0]}>
      {/* Plate */}
      <mesh receiveShadow position={[0, 0.16, 0]}>
        <cylinderGeometry args={[CAKE.standRadius, CAKE.standRadius * 0.97, 0.12, segments]} />
        <meshPhysicalMaterial
          color={PALETTE.metal}
          roughness={0.22}
          metalness={0.82}
          clearcoat={0.6}
        />
      </mesh>
      {/* Bevelled rim catches a highlight and stops the plate reading flat. */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CAKE.standRadius, 0.05, 8, segments]} />
        <meshPhysicalMaterial color="#c3d4e8" roughness={0.15} metalness={0.9} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.28, 0.36, 0.5, Math.max(16, segments / 2)]} />
        <meshPhysicalMaterial color={PALETTE.metal} roughness={0.3} metalness={0.75} />
      </mesh>
      {/* Foot */}
      <mesh receiveShadow position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.95, 1.05, 0.1, Math.max(16, segments / 2)]} />
        <meshPhysicalMaterial color={PALETTE.metal} roughness={0.28} metalness={0.78} />
      </mesh>
    </group>
  );
}

/**
 * Frosting poured over the top tier's edge.
 *
 * The collar matters: without a continuous ring the individual drips read as a
 * picket fence rather than icing that ran. The drips hang from it, each a
 * different length, and each one's rounded top is buried inside the collar so
 * the two merge into a single surface.
 */
function Drips({ detail }: { detail: boolean }) {
  const radius = CAKE.top.radius * 1.014;
  const collarHeight = 0.2;
  const collarBottom = CAKE_TOP_Y - collarHeight;

  const drips = useMemo(() => {
    const count = detail ? 34 : 20;
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count;
      // A few long runs among many short ones is what makes it look poured.
      const roll = seeded(i, 3.3);
      const length = 0.1 + roll * roll * 0.46;
      return {
        length,
        position: [
          Math.cos(angle) * radius,
          collarBottom - length / 2 + 0.04,
          Math.sin(angle) * radius,
        ] as [number, number, number],
      };
    });
  }, [detail, radius, collarBottom]);

  return (
    <group>
      <mesh position={[0, CAKE_TOP_Y - collarHeight / 2 + 0.01, 0]}>
        <cylinderGeometry args={[radius, radius, collarHeight, detail ? 64 : 32]} />
        <meshPhysicalMaterial
          color={PALETTE.drip}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {drips.map((drip, i) => (
        <mesh key={i} position={drip.position}>
          <capsuleGeometry args={[0.048, drip.length, 3, detail ? 8 : 5]} />
          <meshPhysicalMaterial
            color={PALETTE.drip}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Piped rosettes around a tier's rim. */
function Rosettes({
  radius,
  y,
  count,
  scale = 1,
}: {
  radius: number;
  y: number;
  count: number;
  scale?: number;
}) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count;
        return [Math.cos(angle) * radius * 0.94, y, Math.sin(angle) * radius * 0.94] as [
          number,
          number,
          number,
        ];
      }),
    [count, radius, y],
  );

  return (
    <group>
      {items.map((position, i) => (
        <mesh key={i} position={position} scale={[scale, scale * 0.72, scale]}>
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshPhysicalMaterial
            color={PALETTE.frosting}
            roughness={0.5}
            clearcoat={0.3}
            sheen={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Instanced sprinkles — one draw call regardless of count. */
function Sprinkles() {
  const sprinkles = useMemo(() => {
    const count = 120;
    return Array.from({ length: count }, (_, i) => {
      const angle = seeded(i, 1.7) * Math.PI * 2;
      const radius = Math.sqrt(seeded(i, 4.2)) * CAKE.top.radius * 0.86;
      return {
        position: [Math.cos(angle) * radius, CAKE_TOP_Y + 0.018, Math.sin(angle) * radius] as [
          number,
          number,
          number,
        ],
        rotation: [Math.PI / 2, 0, seeded(i, 8.9) * Math.PI] as [number, number, number],
        cyan: seeded(i, 6.4) > 0.55,
      };
    });
  }, []);

  const geometry = useMemo(() => new THREE.CylinderGeometry(0.011, 0.011, 0.07, 5), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.35 }),
    [],
  );

  return (
    <Instances range={sprinkles.length} geometry={geometry} material={material}>
      {sprinkles.map((sprinkle, i) => (
        <Instance
          key={i}
          position={sprinkle.position}
          rotation={sprinkle.rotation}
          color={sprinkle.cyan ? PALETTE.sprinkleA : PALETTE.sprinkleB}
        />
      ))}
    </Instances>
  );
}
