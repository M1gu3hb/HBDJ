import { useCallback, useEffect, useSyncExternalStore } from "react";
import { audioEngine, type SoundEffect } from "@/lib/audioEngine";
import type { Scene } from "@/app/experienceMachine";

/**
 * How loud the music sits in each scene, as a fraction of the configured
 * maximum. The shape of this curve is the point: it dips hard for the wish,
 * bottoms out just before the candles go out, swells for the celebration and
 * ducks again so the letter feels private.
 */
const SCENE_MUSIC_LEVEL: Record<Scene, number> = {
  boot: 0,
  gate: 0.55,
  intro: 0.8,
  memories: 0.9,
  gift: 0.85,
  wish: 0.45,
  cake: 0.3,
  celebration: 1,
  letter: 0.22,
  finale: 0.6,
};

const FADE_MS: Partial<Record<Scene, number>> = {
  celebration: 420,
  cake: 1600,
  letter: 1400,
};

export function useAudioStatus() {
  return useSyncExternalStore(
    (listener) => audioEngine.subscribe(listener),
    () => audioEngine.muted,
    () => false,
  );
}

export function useExperienceAudio() {
  const muted = useAudioStatus();

  const unlock = useCallback(() => audioEngine.unlock(), []);
  const play = useCallback((effect: SoundEffect) => audioEngine.play(effect), []);
  const toggleMuted = useCallback(() => audioEngine.toggleMuted(), []);
  const duck = useCallback(
    (level: number, durationMs?: number) => audioEngine.fadeMusicTo(level, durationMs),
    [],
  );

  return { muted, unlock, play, toggleMuted, duck, hasMusic: audioEngine.hasMusic };
}

/** Drives the per-scene music level. Mounted once, at the app root. */
export function useSceneMusicMix(scene: Scene) {
  useEffect(() => {
    audioEngine.fadeMusicTo(SCENE_MUSIC_LEVEL[scene], FADE_MS[scene] ?? 900);
  }, [scene]);
}

export { SCENE_MUSIC_LEVEL };
