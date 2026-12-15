import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Retain historical artwork in the repo, but only ship current site assets.
const siteFiles = [
  "CNAME",
  "favicon.svg",
  "media/mes-lite-overview.jpg",
  "media/rainpane-storm.jpg",
  "media/rainpane-clear.jpg",
  "media/rainpane-0.1.13-wet-glass.mp4",
  "media/rainpane-focus-compact.mp4",
  "media/stillroom-rainy-city.jpg",
];

export default defineConfig({
  build: { copyPublicDir: false },
  plugins: [
    react(),
    {
      name: "portfolio-media",
      apply: "build",
      generateBundle() {
        for (const fileName of siteFiles) {
          this.emitFile({
            type: "asset",
            fileName,
            source: readFileSync("public/" + fileName),
          });
        }
      },
    },
  ],
});
