import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { CakeStage } from "./CakeStage";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  candleCount: number;
  blownAt: number | null;
  staggerMs: number;
  /** Forwarded so a tap anywhere on the cake can stand in for a blow. */
  onPointerDown?: () => void;
}

/**
 * The only WebGL context in the whole experience.
 *
 * It is mounted lazily by the cake scene and unmounts with it, so the renderer
 * and every buffer it allocated are released before the celebration starts —
 * there is never a second context alive, and nothing survives into the letter.
 */
export default function Cake3D({ candleCount, blownAt, staggerMs, onPointerDown }: Props) {
  const { tier, dpr, reducedMotion } = useQuality();

  return (
    <div className="h-full w-full" onPointerDown={onPointerDown}>
      <Canvas
        shadows={tier !== "low"}
        dpr={dpr}
        camera={{ position: [0, 2.7, 7.2], fov: 42, near: 0.1, far: 60 }}
        gl={{
          antialias: tier === "high",
          powerPreference: "high-performance",
          alpha: true,
          // Readback costs performance, so it is development-only — it exists
          // so the candle extinguish can be asserted on real pixels.
          preserveDrawingBuffer: import.meta.env.DEV,
        }}
        // The scene is lit by hand; no environment map to download.
        onCreated={({ gl }) => {
          gl.setClearAlpha(0);
        }}
      >
        <Suspense fallback={null}>
          <CakeStage
            candleCount={candleCount}
            blownAt={blownAt}
            staggerMs={staggerMs}
            tier={tier}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
