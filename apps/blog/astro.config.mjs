import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://blog.abindran.com",
  output: "static",
  adapter: cloudflare(),
  trailingSlash: "always",
  build: {
    format: "directory",
  },
});
