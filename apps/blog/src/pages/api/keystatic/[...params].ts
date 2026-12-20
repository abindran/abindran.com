import { makeHandler } from "@keystatic/astro/api";
import config from "../../../../keystatic.config.ts";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../../../../../../", import.meta.url));

export const ALL = makeHandler({
  config,
  localBaseDirectory: repoRoot,
});

export const prerender = false;
