/**
 * Single source of truth for everything personal in this experience.
 * Editing this file is enough to re-target the whole thing — see the README.
 */

export const experienceConfig = {
  recipient: {
    name: "Julia",
    relationshipLabel: "mejor amiga",
  },

  /** Short copy shown across the story. Keep every line under ~40 characters. */
  copy: {
    gateTitle: "Tengo algo para ti, Julia.",
    gateAction: "Abrir",
    introSubtitle: "Feliz cumpleaños, mejor amiga.",
    memoriesHint: "Toca cada luz",
    giftLead: "Pero todavía falta algo…",
    giftHint: "Tócalo",
    wishLines: ["Pide un deseo.", "Cuando estés lista…"],
    blowPrompt: "Sopla las velas.",
    celebrationTitle: "Feliz cumpleaños, Julia.",
    celebrationSubtitle: "A mi mejor amiga.",
    letterLead: "Una última cosa…",
    letterAction: "Ábrela",
    finaleTitle: "Feliz cumpleaños.",
    finaleSubtitle: "Para mi mejor amiga. 💙",
    replay: "Volver a verlo",
  },

  theme: {
    primary: "#2563eb",
    deep: "#061a40",
    glow: "#38bdf8",
  },

  /**
   * Music stays disabled until an audio file actually exists.
   * Drop a file at `public/audio/theme.mp3` and flip `enabled` to true.
   * If the file is missing or fails to load, the experience degrades silently.
   */
  music: {
    enabled: false,
    src: "/audio/theme.mp3",
    volume: 0.28,
  },

  /** Procedural UI sounds (synthesised in-browser, no assets required). */
  soundEffects: {
    enabled: true,
    volume: 0.5,
  },

  /**
   * Neutral, editable feelings — deliberately not concrete events.
   * Between 3 and 7 entries works best with the constellation layout.
   */
  memories: [
    "Por todas las risas.",
    "Por todas las conversaciones.",
    "Por estar.",
    "Por todo el caos compartido.",
    "Y por todo lo que todavía falta.",
  ],

  cake: {
    /** Purely decorative. Not an age. 5–9 reads best on a phone. */
    candleCount: 7,
  },

  letter: {
    heading: "Para Julia",
    body: [
      "[ESCRIBE AQUÍ EL PRIMER PÁRRAFO]",
      "[ESCRIBE AQUÍ EL SEGUNDO PÁRRAFO]",
      "[ESCRIBE AQUÍ EL TERCER PÁRRAFO]",
    ],
    signature: "[FIRMA]",
  },

  /**
   * Reserved for a future version. While this is empty the memories scene
   * renders the constellation. Nothing else needs to change.
   */
  photos: [] as string[],
} as const;

export type ExperienceConfig = typeof experienceConfig;
