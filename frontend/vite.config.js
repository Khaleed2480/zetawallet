import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

const at = (file) => path.resolve(import.meta.dirname, file);

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": at("src") } },
  envDir: at("."),
  // The app bundles the Guard source so it can publish it, so the dev server must read it.
  server: { allowedHosts: true, fs: { allow: [at("."), at("../contracts")] } },
  // The build stays at the project root: Chrome links a wallet to the folder it was loaded from.
  ...(mode === "extension" && {
    root: at("extension"),
    publicDir: at("extension/public"),
    build: {
      outDir: at("../dist-extension"),
      emptyOutDir: true,
      sourcemap: true,
      minify: false,
      rollupOptions: { input: at("extension/dashboard.html") },
    },
  }),
}));
