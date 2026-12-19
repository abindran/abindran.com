import astro from "eslint-plugin-astro";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "**/node_modules/",
      "**/dist/",
      "**/.astro/",
      "**/.wrangler/",
      "SDD/",
      "coverage/",
      "test-results/",
      "playwright-report/",
      "packages/design-tokens/generated/",
      "tests/fixtures/",
      "apps/*/public/og/",
      "apps/blog/public/cms-icon.png",
      "apps/blog/src/generated/",
    ],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  tseslint.configs.eslintRecommended,
  tseslint.configs.strict,
  tseslint.configs.stylistic,
  astro.configs.recommended,
);
