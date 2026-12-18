import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    coverage: {
      include: [
        "src/catalog.ts",
        "src/flags.ts",
        "src/app/sitemap.ts",
        "src/app/robots.ts",
        "src/proxy.ts",
        "src/logs.ts",
        "src/events.ts",
      ],
      thresholds: { lines: 90, branches: 90 },
      reporter: ["text", "json-summary", "lcov"],
    },
    reporters: ["default", "junit"],
    outputFile: { junit: "reports/junit.xml" },
  },
});
