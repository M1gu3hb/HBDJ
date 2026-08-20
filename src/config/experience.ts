/**
 * Single source of truth for everything personal in this experience.
 * Editing this file is enough to re-target the whole thing — see the README.
 */

export const experienceConfig = {
  recipient: {
    name: "Julia",
    relationshipLabel: "mejor amiga",
    age: 17,
  },

  /** Short copy shown across the story. Keep every line under ~40 characters. */
  copy: {
    gateTitle: "Hice esto para ti, Julia.",
    gateAction: "Abrir",
    introSubtitle: "",
    memoriesHint: "Toca cada luz",
    giftLead: "Pero todavía falta algo…",
    giftHint: "Tócalo",
    wishLines: ["Pide un deseo.", "Uno que sí valga la pena."],
    blowPrompt: "Sopla las velas.",
    celebrationTitle: "Felices 17, Julia.",
    celebrationSubtitle: "Y que vengan muchísimos más.",
    letterLead: "Ahora sí, lo importante…",
    letterAction: "Ábrela",
    finaleTitle: "Felices 17.",
    finaleSubtitle: "Siempre cuentas conmigo. 💙",
    replay: "Volver a verlo",
  },

  theme: {
    primary: "#2563eb",
    deep: "#061a40",
    glow: "#38bdf8",
  },

  /**
   * Gentle Theme — PeriTune, CC BY 3.0, served from Wikimedia Commons.
   * Playback begins with the first opening gesture and gracefully falls back
   * to the procedural sound design if the remote audio cannot load.
   */
  music: {
    enabled: true,
    src: "https://upload.wikimedia.org/wikipedia/commons/5/50/%E3%80%90%E7%84%A1%E6%96%99%E3%83%95%E3%83%AA%E3%83%BCBGM%E3%80%91%E5%84%AA%E3%81%97%E3%81%84%E3%83%94%E3%82%A2%E3%83%8E%E3%83%BB%E3%82%AA%E3%83%AB%E3%82%B4%E3%83%BC%E3%83%AB%E3%83%BB%E3%82%AE%E3%82%BF%E3%83%BC%E3%82%BD%E3%83%AD%E3%80%8CGentle_Theme%E3%80%8D.opus",
    volume: 0.22,
  },

  /** Procedural UI sounds (synthesised in-browser, no assets required). */
  soundEffects: {
    enabled: true,
    volume: 0.5,
  },

  memories: [
    "Gracias por las risas.",
    "Gracias por ser tú.",
    "Gracias por todo lo compartido.",
    "Gracias por cada plática.",
    "Gracias por todos estos años.",
    "Eres una persona increíble.",
    "Y gracias por todo, Julia. 💙",
  ],

  cake: {
    /** Purely decorative. Not an age. 5–9 reads best on a phone. */
    candleCount: 7,
  },

  letter: {
    heading: "Para Julia",
    body: [
      "Ya son 17. Y obviamente no podía dejar esto en un simple “feliz cumpleaños” por mensaje. Desde secundaria has estado en una parte enorme de mi vida y, entre todo lo que ha cambiado desde entonces, me gusta mucho que haya algo que siga siendo verdad: sigues siendo mi mejor amiga.",
      "Gracias por todas las risas, por las conversaciones que empiezan con cualquier tontería y terminan quién sabe dónde, por todo lo que hemos compartido y, sobre todo, gracias por ser tú. Hay gente que uno conoce y ya; y hay personas que, sin darse cuenta, terminan formando parte de tu historia. Tú eres de esas.",
      "Espero que tus 17 estén llenos de cosas que de verdad te hagan feliz: momentos que valgan la pena, gente que te quiera bien, metas que te emocionen y muchísimas razones para reírte. Y cuando no todo salga perfecto —porque nunca pasa— quiero que recuerdes algo muy simple: siempre cuentas conmigo.",
      "Y aunque últimamente no siempre hablemos tanto, quiero que tengas claro que eso no cambia nada. Tú sabes que a veces ando ocupado y se me va el tiempo, pero eso no significa que me olvide de ti. Sigues estando presente y sigues teniendo el mismo lugar en mi vida.",
      "De hecho, aunque un día dejáramos de hablar diez años, seguirías siendo mi mejor amiga. Hay amistades que no se miden por cuántos mensajes se mandan al día, sino por el lugar que una persona ya tiene en tu vida. Tú tienes el tuyo, y no tienes que preocuparte por perderlo.",
      "Eres una persona increíble, Julia. Nunca lo olvides. Gracias por seguir aquí, por todos estos años y por todo lo que todavía nos falta compartir. Feliz cumpleaños. 💙",
    ],
    signature: "MH97",
  },

  /**
   * Reserved for a future version. While this is empty the memories scene
   * renders the constellation. Nothing else needs to change.
   */
  photos: [] as string[],
} as const;

export type ExperienceConfig = typeof experienceConfig;
