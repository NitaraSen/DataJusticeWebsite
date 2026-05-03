import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "src");

export default defineConfig({
  root,
  publicDir: false,
  build: {
    outDir: resolve(root, "..", "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        courses: resolve(root, "courses.html"),
        events: resolve(root, "events.html"),
        projects: resolve(root, "projects.html"),
        addProject: resolve(root, "add-project.html"),
      },
    },
  },
});
