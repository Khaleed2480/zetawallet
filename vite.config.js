import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const isExtension = mode === "extension";

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
    server: { allowedHosts: true },
    // Extension build: separate output folder and its own static files (manifest).
    ...(isExtension && {
      publicDir: "extension/public",
      build: {
        outDir: "dist-extension",
        emptyOutDir: true,
        sourcemap: true,
        minify: false,
        rollupOptions: {
          input: {
            popup: path.resolve(import.meta.dirname, "popup.html"),
            sidepanel: path.resolve(import.meta.dirname, "sidepanel.html"),
            dashboard: path.resolve(import.meta.dirname, "dashboard.html"),
          },
        },
      },
    }),
  };
});