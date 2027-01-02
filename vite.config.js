import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
import medium from "./api/medium.js";

// Match the Vercel function in both local development and production previews.
function serveMedium(server) {
  server.middlewares.use("/api/medium", medium);
}

// Public photos are optional. Discover them at startup/build so pending profiles
// never request a missing file, and adding the named photograph needs no code edit.
const catalogueImages = ["", "thumbs/"].flatMap(directory =>
  readdirSync(new URL("./public/images/catalogue/" + directory, import.meta.url))
    .filter(name => /\.(?:jpe?g|png|webp)$/i.test(name)).map(name => "/images/catalogue/" + directory + name));

export default defineConfig({
  // Resolve the router re-exports as ESM for the static renderer.
  ssr: { resolve: { externalConditions: ["node", "module-sync"] } },
  plugins: [react(), {
    name: "medium-feed",
    configureServer: serveMedium,
    configurePreviewServer: serveMedium,
  }],
  define: { __CATALOGUE_IMAGES__: JSON.stringify(catalogueImages) },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-runtime": ["react", "react-dom", "react-router-dom", "@remix-run/router"],
          "catalogue-photos": ["./src/utils/plantImages.js", "./src/data/plantImageSources.json"],
          // Cache the added catalogue records independently of the application.
          // Detailed guides remain lazy-loaded only when a profile is opened.
          "catalogue-collection": ["./src/data/expansion/collection.js", "./src/data/expansion/perennials.js"],
          "catalogue-additions": [
            "./src/data/expansion/additionsIndoor.js",
            "./src/data/expansion/additionsOutdoor.js",
            "./src/data/expansion/additionsEdiblesSucculents.js",
          ],
        },
      },
    },
  },
});
