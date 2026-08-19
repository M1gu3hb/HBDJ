import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    target: "es2020",
    cssTarget: "safari14",
    // three.js is a single large lazy chunk by design; it is only fetched when
    // the cake scene is about to mount, so the default 500 kB warning is noise.
    chunkSizeWarningLimit: 1200,
    // Never inline fonts. Vite's default 4 kB threshold silently turns small
    // subsets (Manrope's Cyrillic-ext slice is 2.5 kB) into `data:` URIs, which
    // the strict `font-src 'self'` CSP in vercel.json then blocks outright.
    // Keeping them as real files means the policy can stay tight.
    assetsInlineLimit: (filePath: string) =>
      /\.(woff2?|ttf|otf|eot)$/i.test(filePath) ? false : undefined,
    rollupOptions: {
      output: {
        manualChunks: {
          // The 3D cake is the heaviest payload and is only needed from the
          // CAKE scene onward, so it gets its own lazily-loaded chunk.
          three: ["three", "@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
});
