import config from "./astro.config.mjs";

export default {
  ...config,
  outDir: "../../tests/fixtures/blog-phase-b-dist",
  cacheDir: "./node_modules/.astro-phase-b",
};
