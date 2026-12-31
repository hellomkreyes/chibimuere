import { defineConfig } from "vite";
import { resolve } from "node:path";
import { contentPlugin } from "./scripts/content-plugin.js";

// Authoring comments stay in the source. The built pages drop them, so the
// first-visit budget counts only what a visitor needs. The "night terminal"
// comment is a view-source easter egg and stays.
const stripBuildComments = {
  name: "strip-build-comments",
  transformIndexHtml: {
    order: "post",
    handler: (html) => html.replace(/<!--[\s\S]*?-->/g, (comment) => (comment.includes("night terminal") ? comment : "")),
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
