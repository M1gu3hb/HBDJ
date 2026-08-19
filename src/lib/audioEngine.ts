import { experienceConfig } from "@/config/experience";

export type SoundEffect = "tap" | "chime" | "whoosh" | "swell" | "puff" | "boom" | "paper";

/**
 * Audio for the experience.
 *
 * Two independent sources:
 *  1. Optional background music — a plain <audio> element, disabled until a
 *     real file exists at `config.music.src`. A missing or failing file is a
 *     non-event: the story never depends on it.
 *  2. UI sound effects — synthesised on the fly with the Web Audio API, so the
 *     project ships zero audio assets and zero licensing questions.
 *
 * Everything is created lazily behind a real user gesture, because browsers
 * will not let an AudioContext start otherwise.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private music: HTMLAudioElement | null = null;
  private musicFade: number | null = null;
  private musicAvailable = false;
  private targetMusicVolume: number = experienceConfig.music.volume;

  muted = false;
  unlocked = false;

  private listeners = new Set<() => void>();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  /** Must be called from inside a user-gesture handler. */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.value = experienceConfig.soundEffects.volume;
        this.sfxBus.connect(this.ctx.destination);
        void this.ctx.resume();
      }
    } catch {
      this.ctx = null;
    }

    if (experienceConfig.music.enabled) this.initMusic();
    this.emit();
  }

  private initMusic() {
    try {
      const el = new Audio(experienceConfig.music.src);
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      el.addEventListener("canplay", () => {
        this.musicAvailable = true;
        this.emit();
      });
      // A missing file is expected before the song is added — stay quiet.
      el.addEventListener("error", () => {
        this.musicAvailable = false;
        this.music = null;
        this.emit();
      });
      this.music = el;
      void el.play().catch(() => {
        /* Blocked autoplay simply means no music; the story continues. */
      });
    } catch {
      this.music = null;
    }
  }

  get hasMusic() {
    return this.musicAvailable && !!this.music;
  }

  /** Cross-fades music toward `volume` (0–1 of the configured maximum). */
  fadeMusicTo(level: number, durationMs = 900) {
    this.targetMusicVolume = experienceConfig.music.volume * Math.max(0, Math.min(1, level));
    const el = this.music;
    if (!el) return;

    if (this.musicFade !== null) window.cancelAnimationFrame(this.musicFade);
    const from = el.volume;
    const to = this.muted ? 0 : this.targetMusicVolume;
    const start = performance.now();

    const step = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - start) / durationMs);
      // easeOutQuad keeps fades from sounding mechanical.
      el.volume = from + (to - from) * (1 - (1 - t) * (1 - t));
      if (t < 1) this.musicFade = window.requestAnimationFrame(step);
      else this.musicFade = null;
    };
    this.musicFade = window.requestAnimationFrame(step);
  }

  toggleMuted() {
    this.muted = !this.muted;
    if (this.music) this.fadeMusicTo(this.targetMusicVolume / experienceConfig.music.volume, 320);
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(
        this.muted ? 0 : experienceConfig.soundEffects.volume,
        this.ctx.currentTime,
        0.05,
      );
    }
    this.emit();
    return this.muted;
  }

  // ── Procedural effects ──────────────────────────────────────────────────

  private noiseBuffer: AudioBuffer | null = null;

  private getNoise(ctx: AudioContext) {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }

  private tone(
    freq: number,
    opts: { dur: number; gain: number; type?: OscillatorType; glideTo?: number; delay?: number },
  ) {
    const ctx = this.ctx;
    const bus = this.sfxBus;
    if (!ctx || !bus || this.muted) return;

    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = opts.type ?? "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.glideTo)
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.glideTo), t0 + opts.dur);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(opts.gain, t0 + Math.min(0.03, opts.dur * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);

    osc.connect(env).connect(bus);
    osc.start(t0);
    osc.stop(t0 + opts.dur + 0.05);
  }

  private noise(opts: {
    dur: number;
    gain: number;
    from: number;
    to: number;
    q?: number;
    delay?: number;
  }) {
    const ctx = this.ctx;
    const bus = this.sfxBus;
    if (!ctx || !bus || this.muted) return;

    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.getNoise(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = opts.q ?? 1;
    filter.frequency.setValueAtTime(opts.from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + opts.dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(opts.gain, t0 + opts.dur * 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);

    src.connect(filter).connect(env).connect(bus);
    src.start(t0);
    src.stop(t0 + opts.dur + 0.05);
  }

  play(effect: SoundEffect) {
    if (!this.ctx || this.muted || !experienceConfig.soundEffects.enabled) return;
    void this.ctx.resume();

    switch (effect) {
      case "tap":
        this.tone(880, { dur: 0.09, gain: 0.06, type: "triangle", glideTo: 1180 });
        break;
      case "chime":
        this.tone(1046.5, { dur: 1.5, gain: 0.09 });
        this.tone(1567.9, { dur: 1.3, gain: 0.05, delay: 0.06 });
        this.tone(2093, { dur: 1.1, gain: 0.03, delay: 0.12 });
        break;
      case "whoosh":
        this.noise({ dur: 0.7, gain: 0.07, from: 320, to: 2600, q: 0.7 });
        break;
      case "swell":
        this.tone(180, { dur: 1.8, gain: 0.1, type: "sine", glideTo: 720 });
        this.noise({ dur: 1.8, gain: 0.05, from: 200, to: 3200, q: 0.5 });
        break;
      case "puff":
        this.noise({ dur: 0.55, gain: 0.11, from: 1400, to: 220, q: 0.5 });
        break;
      case "boom":
        this.tone(120, { dur: 1.6, gain: 0.16, type: "sine", glideTo: 42 });
        this.noise({ dur: 1.1, gain: 0.09, from: 900, to: 120, q: 0.4 });
        this.tone(523.25, { dur: 1.4, gain: 0.05, delay: 0.05 });
        break;
      case "paper":
        this.noise({ dur: 0.34, gain: 0.05, from: 2600, to: 900, q: 1.6 });
        break;
    }
  }

  /** Releases everything. Only used if the whole app tears down. */
  dispose() {
    if (this.musicFade !== null) window.cancelAnimationFrame(this.musicFade);
    this.music?.pause();
    this.music = null;
    void this.ctx?.close();
    this.ctx = null;
    this.sfxBus = null;
    this.unlocked = false;
  }
}

export const audioEngine = new AudioEngine();
