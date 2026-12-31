import { defineConfig } from "vite";
import { resolve } from "node:path";
import { contentPlugin } from "./scripts/content-plugin.js";

// Build notes stay in the source. The built pages drop them, so the first-visit
// budget counts only what a visitor needs. Comments written for view-source
// readers stay: the night terminal, the easter eggs, and the cookie joke.
const stripBuildComments = {
  name: "strip-build-comments",
  transformIndexHtml: {
    order: "post",
    handler: (html) => html.replace(/<!--[\s\S]*?-->/g, (comment) => (/night terminal|easter egg|this is the joke/i.test(comment) ? comment : "")),
  },
};

export default defineConfig({
  // Served from the root of chibimuere.com (custom domain via public/CNAME).
  base: "/",
  plugins: [contentPlugin("src/content.json"), stripBuildComments],
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        resume: resolve(import.meta.dirname, "resume.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
