import { defineConfig } from "vite-plus";
import ultracite from "ultracite/oxfmt";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";

// An extended config, because the root's own overrides lose to the preset's.
const exactBooleans = {
  overrides: [
    {
      // Both ask for toBeTruthy() and toBeFalsy(), which also pass on 1, undefined or null.
      files: ["**/*.test.{ts,tsx}"],
      plugins: ["vitest" as const],
      rules: {
        "vitest/prefer-to-be-truthy": "off" as const,
        "vitest/prefer-to-be-falsy": "off" as const,
      },
    },
  ],
};

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ultracite.ignorePatterns,
  },
  lint: {
    env: core.env,
    extends: [core, react, tanstack, vitest, exactBooleans],
    ignorePatterns: [...core.ignorePatterns, "apps/site/src/components/primitives/dither/**"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "eslint/no-empty-function": "off",
    },
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    cache: true,
  },
});
