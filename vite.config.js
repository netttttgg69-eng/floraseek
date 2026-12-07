import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";

// Public photos are optional. Discover them at startup/build so pending profiles
// never request a missing file, and adding the named photograph needs no code edit.
const catalogueImages = readdirSync(new URL("./public/images/catalogue/", import.meta.url))
  .filter(name => /\.(?:jpe?g|png|webp)$/i.test(name)).map(name => "/images/catalogue/" + name);

export default defineConfig({
  plugins: [react()],
  define: { __CATALOGUE_IMAGES__: JSON.stringify(catalogueImages) },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { "react-runtime": ["react", "react-dom", "react-router-dom"] },
      },
    },
  },
});
