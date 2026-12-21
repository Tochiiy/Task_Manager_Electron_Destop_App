import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";

// Dev needs inline scripts/styles and the HMR websocket; production stays strict.
// Neither policy allows 'unsafe-eval'.
const csp: Plugin = {
  name: "inject-csp",
  transformIndexHtml: () => {
    const dev = process.env.NODE_ENV === "development";
    return [
      {
        tag: "meta",
        attrs: {
          "http-equiv": "Content-Security-Policy",
          content: dev
            ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' ws: wss: http: https:; img-src 'self' data: blob:"
            : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:",
        },
        injectTo: "head-prepend",
      },
    ];
  },
};

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "outdir/main",
      lib: { entry: "electron/main.ts", formats: ["cjs"], fileName: () => "main.js" },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "outdir/preload",
      lib: {
        entry: "electron/preload.ts",
        formats: ["cjs"],
        fileName: () => "preload.js",
      },
    },
  },
  renderer: {
    plugins: [react(), csp],
    build: { outDir: "outdir/renderer" },
  },
});
