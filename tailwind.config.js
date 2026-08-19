/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "var(--night)",
        abyss: "var(--abyss)",
        deep: "var(--deep-blue)",
        royal: "var(--royal-blue)",
        electric: "var(--electric-blue)",
        glow: "var(--sky-glow)",
        ice: "var(--ice)",
        silver: "var(--silver)",
      },
      fontFamily: {
        script: ["Allura", "cursive"],
        sans: ["'Manrope Variable'", "Manrope", "system-ui", "sans-serif"],
        letter: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
        soft: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
