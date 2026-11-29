import { defineConfig } from "vite-plus";

// Separate from vite.config.ts: the Cloudflare and Start plugins don't run under tests.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    // Styles are skipped, except the text the MCP server hands out.
    css: { include: [/\?raw/u] },
  },
});
