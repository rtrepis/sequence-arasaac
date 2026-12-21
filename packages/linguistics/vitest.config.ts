import { defineConfig } from "vitest/config";

// Les proves del motor corren a Node: és codi pur, sense React ni navegador
export default defineConfig({
  test: {
    environment: "node",
  },
});
