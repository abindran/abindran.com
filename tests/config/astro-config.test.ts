import { describe, expect, test } from "vitest";
import { importRepoModule } from "../helpers.ts";

interface AstroConfig {
  readonly site?: string;
  readonly output?: string;
  readonly trailingSlash?: string;
  readonly build?: { readonly format?: string };
  readonly adapter?: { readonly name?: string };
}

async function loadConfig(app: string): Promise<AstroConfig> {
  const module = await importRepoModule<{ default: AstroConfig }>(
    `apps/${app}/astro.config.mjs`,
  );
  return module.default;
}

describe("astro config", () => {
  test("[REQ-HAR-001] apps/main is a static site on https://abindran.com with trailing slashes and directory output", async () => {
    const config = await loadConfig("main");
    expect(config.site).toBe("https://abindran.com");
    expect(config.output).toBe("static");
    expect(config.trailingSlash).toBe("always");
    expect(config.build?.format).toBe("directory");
    expect(config.adapter).toBeUndefined();
  });

  test("[REQ-HAR-001] apps/blog is a static site on https://blog.abindran.com with the Cloudflare adapter, trailing slashes, and directory output", async () => {
    const config = await loadConfig("blog");
    expect(config.site).toBe("https://blog.abindran.com");
    expect(config.output).toBe("static");
    expect(config.trailingSlash).toBe("always");
    expect(config.build?.format).toBe("directory");
    expect(config.adapter?.name).toBe("@astrojs/cloudflare");
  });
});
