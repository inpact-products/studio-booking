// INPACT's build settings for this product. The platform owns this file; contributors don't change it.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL("..", import.meta.url)),
  base: process.env.INPACT_BASE || "/",
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true },
});
