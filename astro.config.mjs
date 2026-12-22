// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://maddy333.github.io",
  output: "static",
  build: { inlineStylesheets: "auto" },
  vite: { plugins: [tailwindcss()] },
});
