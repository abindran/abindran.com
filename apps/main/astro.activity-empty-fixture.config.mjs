import config from "./astro.config.mjs";

export default {
  ...config,
  outDir: "../../tests/fixtures/main-activity-empty-dist",
  cacheDir: "./node_modules/.astro-activity-empty-fixture",
};
