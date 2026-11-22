import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  resolve: {
    alias: {
      "next/link": path.resolve(import.meta.dirname, "./src/components/ui/link.tsx"),
      "next/image": path.resolve(import.meta.dirname, "./src/components/ui/image.tsx"),
      "next/navigation": path.resolve(import.meta.dirname, "./src/lib/navigation.ts"),
      "@/components/ui": path.resolve(import.meta.dirname, "./src/components/ui"),
      "@": path.resolve(import.meta.dirname, "./src"),
      "@repo/ui": path.resolve(import.meta.dirname, "../../packages/ui/src"),
      "ui": path.resolve(import.meta.dirname, "../../packages/ui/src"),
    },
  },
  server: {
    port: 9002,
  },
});
