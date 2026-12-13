import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    platform: "browser",
    dts: true,
    css: {
      // Matches the `./styles.css` export in package.json.
      fileName: "index.css",
    },
  },
  run: {
    tasks: {
      build: {
        command: "vp pack",
      },
      dev: {
        command: "vp pack --watch",
        cache: false,
      },
    },
  },
});
