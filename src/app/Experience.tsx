import { Suspense, lazy, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useExperience, type Scene } from "./experienceMachine";
import { useSceneMusicMix } from "@/hooks/useExperienceAudio";
import { AmbientBackground } from "@/components/AmbientBackground";
import { SoundControl } from "@/components/SoundControl";
import { BootScene } from "@/scenes/BootScene";
import { GateScene } from "@/scenes/GateScene";
import { IntroScene } from "@/scenes/IntroScene";
import { MemoriesScene } from "@/scenes/MemoriesScene";

/**
 * Scenes past the constellation carry the heavy dependencies — GSAP for the
 * gift and the envelope, three.js for the cake, canvas-confetti for the
 * celebration. Splitting them keeps the first screen small; the prefetch below
 * means the split is never something the viewer can feel.
 */
const GiftScene = lazy(() => import("@/scenes/GiftScene").then((m) => ({ default: m.GiftScene })));
const WishScene = lazy(() => import("@/scenes/WishScene").then((m) => ({ default: m.WishScene })));
const CakeScene = lazy(() => import("@/scenes/CakeScene").then((m) => ({ default: m.CakeScene })));
const CelebrationScene = lazy(() =>
  import("@/scenes/CelebrationScene").then((m) => ({ default: m.CelebrationScene })),
);
const LetterScene = lazy(() =>
  import("@/scenes/LetterScene").then((m) => ({ default: m.LetterScene })),
);
const FinaleScene = lazy(() =>
  import("@/scenes/FinaleScene").then((m) => ({ default: m.FinaleScene })),
);

/**
 * Warm the next chunks while the viewer is busy with the current scene.
 * Each entry is fetched a whole scene ahead of where it is needed, so by the
 * time the story arrives the module is already in the browser cache.
 */
const PREFETCH: Partial<Record<Scene, Array<() => Promise<unknown>>>> = {
  intro: [() => import("@/scenes/GiftScene"), () => import("@/scenes/WishScene")],
  memories: [() => import("@/scenes/CakeScene"), () => import("@/components/Cake3D")],
  gift: [() => import("@/scenes/CelebrationScene")],
  cake: [() => import("@/scenes/LetterScene"), () => import("@/scenes/FinaleScene")],
};

/**
 * The stage.
 *
 * One fixed 100dvh surface, one persistent background, and exactly one scene
 * mounted at a time. `mode="wait"` matters: the outgoing scene finishes
 * leaving before the next one arrives, which is what keeps the whole thing
 * reading as a single continuous take — and it also guarantees a scene's
 * timers, GSAP timelines, WebGL context and microphone are released before
 * its successor claims anything.
 */
export function Experience() {
  const scene = useExperience((s) => s.scene);
  const runId = useExperience((s) => s.runId);
  const unlocked = useExperience((s) => s.unlocked);

  useSceneMusicMix(scene);

  useEffect(() => {
    PREFETCH[scene]?.forEach((load) => {
      // A failed prefetch is harmless: React.lazy will simply fetch it later.
      void load().catch(() => undefined);
    });
  }, [scene]);

  return (
    <main className="stage">
      <AmbientBackground scene={scene} />

      <AnimatePresence mode="wait" initial={false}>
        {/* Keying on the run id as well as the scene makes "watch it again"
            a genuine remount rather than a reused component tree. */}
        <SceneRenderer key={`${runId}-${scene}`} scene={scene} />
      </AnimatePresence>

      <SoundControl visible={unlocked && scene !== "boot" && scene !== "gate"} />
    </main>
  );
}

function SceneRenderer({ scene }: { scene: Scene }) {
  // No visible fallback: the outgoing scene has already faded to black by the
  // time this resolves, and a spinner mid-story would be worse than a beat of
  // darkness.
  return (
    <Suspense fallback={null}>
      <SceneSwitch scene={scene} />
    </Suspense>
  );
}

function SceneSwitch({ scene }: { scene: Scene }) {
  switch (scene) {
    case "boot":
      return <BootScene />;
    case "gate":
      return <GateScene />;
    case "intro":
      return <IntroScene />;
    case "memories":
      return <MemoriesScene />;
    case "gift":
      return <GiftScene />;
    case "wish":
      return <WishScene />;
    case "cake":
      return <CakeScene />;
    case "celebration":
      return <CelebrationScene />;
    case "letter":
      return <LetterScene />;
    case "finale":
      return <FinaleScene />;
    default:
      return null;
  }
}
