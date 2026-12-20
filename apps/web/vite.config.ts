import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 2000,
    // Dues entrades: l'app (`index.html`) i la vista de pàgina de l'ajuda, que
    // és estàtica i no carrega l'app. El manifest diu a
    // `scripts/seo/prerender.ts` com es diu el fitxer de la segona
    manifest: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        staticPageTracking: path.resolve(
          __dirname,
          "src/staticPageTracking.ts",
        ),
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@features": path.resolve(__dirname, "src/features"),
      "@shared": path.resolve(__dirname, "src/shared"),
      "@app": path.resolve(__dirname, "src/app"),
      "@components": path.resolve(__dirname, "src/components"),
    },
  },
  server: {
    hmr: { overlay: false },
    // Proxy /api al backend Express en dev per evitar problemes CORS amb cookies httpOnly
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
