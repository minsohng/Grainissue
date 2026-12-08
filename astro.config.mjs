// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

// GitHub Pages project site: served under /Grainissue
export default defineConfig({
  site: "https://minsohng.github.io",
  base: "/Grainissue",
  build: { format: "file" },
  integrations: [mdx(), sitemap()],
});
