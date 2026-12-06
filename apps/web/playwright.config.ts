import { defineConfig, devices } from "@playwright/test";

// Configuració de Playwright per fer captures i vídeos de la notícia multiple-sequences
export default defineConfig({
  testDir: "./e2e",
  timeout: 600000,
  use: {
    baseURL: "http://localhost:5173",
    viewport: { width: 1280, height: 800 },
    // Captura vídeo per a tots els tests (s'usa per als passos del view)
    video: "off",
    // Mode headless per defecte; usar --headed per veure el navegador
    headless: true,
    // Des de la release del desembre del 2026, l'escriptori obre l'edició nova
    // per defecte. Les proves es van escriure per a la d'abans, i la fixen
    // aquí; les que proven la nova (i les captures de les notícies de la
    // release) la demanen amb `localStorage.setItem("editLayout", "new")`.
    // La visita guiada de la vista nova, que surt sola la primera vegada, es
    // dona per vista: només la proven les seves proves
    storageState: {
      cookies: [],
      origins: [
        {
          origin: "http://localhost:5173",
          localStorage: [
            { name: "editLayout", value: "classic" },
            { name: "guidedTourSeen", value: '["edit","view"]' },
          ],
        },
      ],
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
