import config from "./astro.config.mjs";

export default {
  ...config,
  outDir: "../../tests/fixtures/blog-dist",
  cacheDir: "./node_modules/.astro-fixture",
};
