import { create } from "zustand";

export const SCENE_ORDER = [
  "boot",
  "gate",
  "intro",
  "memories",
  "gift",
  "wish",
  "cake",
  "celebration",
  "letter",
  "finale",
] as const;

export type Scene = (typeof SCENE_ORDER)[number];

/**
 * Per-scene ambience. `AmbientBackground` springs between these instead of
 * hard-cutting, so the whole story reads as one continuous room.
 *
 *  glow      – normalised position of the main light source
 *  intensity – how strongly that light reads
 *  density   – ambient particle density multiplier (0 = none)
 *  vignette  – edge darkening
 *  hue       – 0 keeps the base navy, 1 pushes toward royal blue
 */
export interface Ambience {
  glow: { x: number; y: number };
  intensity: number;
  density: number;
  vignette: number;
  hue: number;
}

export const AMBIENCE: Record<Scene, Ambience> = {
  boot: { glow: { x: 0.5, y: 0.5 }, intensity: 0.16, density: 0, vignette: 0.9, hue: 0 },
  gate: { glow: { x: 0.5, y: 0.62 }, intensity: 0.4, density: 0.45, vignette: 0.82, hue: 0.15 },
  intro: { glow: { x: 0.5, y: 0.42 }, intensity: 0.72, density: 0.7, vignette: 0.68, hue: 0.35 },
  memories: { glow: { x: 0.36, y: 0.34 }, intensity: 0.5, density: 1, vignette: 0.72, hue: 0.2 },
  gift: { glow: { x: 0.5, y: 0.52 }, intensity: 0.58, density: 0.55, vignette: 0.76, hue: 0.3 },
  wish: { glow: { x: 0.5, y: 0.58 }, intensity: 0.2, density: 0.28, vignette: 0.94, hue: 0.05 },
  cake: { glow: { x: 0.5, y: 0.46 }, intensity: 0.26, density: 0.22, vignette: 0.96, hue: 0.1 },
  celebration: { glow: { x: 0.5, y: 0.4 }, intensity: 1, density: 0.9, vignette: 0.5, hue: 0.6 },
  letter: { glow: { x: 0.5, y: 0.5 }, intensity: 0.34, density: 0.4, vignette: 0.86, hue: 0.12 },
  finale: { glow: { x: 0.5, y: 0.48 }, intensity: 0.52, density: 0.75, vignette: 0.7, hue: 0.28 },
};

/**
 * Must be at least as long as a scene exit (850 ms in `SceneShell`), because
 * that is exactly how long the outgoing scene's buttons stay in the document.
 * Every legitimate pair of consecutive advances in the story is seconds apart,
 * so there is nothing for this to get in the way of.
 */
const ADVANCE_LOCK_MS = 900;

interface ExperienceState {
  scene: Scene;
  /** Timestamp of the last successful advance, for the double-tap guard. */
  lastAdvanceAt: number;
  /** Incremented on every restart so effects can key off a fresh run. */
  runId: number;
  /** True once the user has produced the gesture that unlocks audio. */
  unlocked: boolean;
  candlesBlown: boolean;
  letterOpened: boolean;

  goToScene: (scene: Scene) => void;
  nextScene: () => void;
  unlock: () => void;
  setCandlesBlown: (value: boolean) => void;
  setLetterOpened: (value: boolean) => void;
  restart: () => void;
}

/**
 * Development-only deep link: `?scene=cake` boots straight into a scene.
 *
 * The first scene `AnimatePresence` mounts skips its enter animation, so this
 * is also the only way to inspect a scene's real layout in an environment
 * where `requestAnimationFrame` never fires (a headless or backgrounded page).
 * Stripped from production builds.
 */
function initialScene(): Scene {
  if (!import.meta.env.DEV || typeof window === "undefined") return "boot";
  const requested = new URLSearchParams(window.location.search).get("scene");
  return (SCENE_ORDER as readonly string[]).includes(requested ?? "")
    ? (requested as Scene)
    : "boot";
}

export const useExperience = create<ExperienceState>((set, get) => ({
  scene: initialScene(),
  lastAdvanceAt: 0,
  runId: 0,
  unlocked: import.meta.env.DEV && initialScene() !== "boot",
  candlesBlown: false,
  letterOpened: false,

  goToScene: (scene) => {
    if (get().scene === scene) return;
    set({ scene });
  },

  /**
   * Advance one step.
   *
   * The guard is deliberate. `AnimatePresence` keeps the outgoing scene
   * mounted for the length of its exit, so without it a second activation of
   * the same button — a double tap, an impatient click, a held Enter key —
   * advances twice and skips a whole scene. `SceneShell` already makes the
   * departing scene inert; this is the backstop for anything that reaches the
   * store another way.
   */
  nextScene: () => {
    const { scene, lastAdvanceAt } = get();
    const now = Date.now();
    if (now - lastAdvanceAt < ADVANCE_LOCK_MS) return;

    const next = SCENE_ORDER[SCENE_ORDER.indexOf(scene) + 1];
    if (next) set({ scene: next, lastAdvanceAt: now });
  },

  unlock: () => set({ unlocked: true }),
  setCandlesBlown: (candlesBlown) => set({ candlesBlown }),
  setLetterOpened: (letterOpened) => set({ letterOpened }),

  /**
   * A full narrative reset without a page reload. Scene-local resources
   * (timers, GSAP timelines, WebGL, the mic) are released by each scene's own
   * unmount cleanup, so this only has to rewind the story state. `unlocked`
   * survives on purpose: the audio gesture has already been granted.
   */
  restart: () =>
    set((state) => ({
      scene: "gate",
      runId: state.runId + 1,
      lastAdvanceAt: 0,
      candlesBlown: false,
      letterOpened: false,
    })),
}));

// Development affordance: jump straight to any scene from the console instead
// of replaying the whole story. Stripped entirely from production builds.
if (import.meta.env.DEV) {
  (window as unknown as { experience?: typeof useExperience }).experience = useExperience;
}
