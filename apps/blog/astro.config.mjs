import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import { loadProfile } from "@abindran/profile";
import expressiveCode from "astro-expressive-code";
import { fileURLToPath } from "node:url";
import { defineConfig, envField } from "astro/config";
import { remarkDiagrams } from "./src/lib/diagram.ts";
import { assertEntries, contentRoot, loadEntries } from "./src/lib/entries.ts";
import { remarkMath } from "./src/lib/math.ts";
import { remarkSandbox } from "./src/lib/sandbox.ts";
import { homeDescription } from "./src/lib/seo.ts";

function blogEntries() {
  return {
    name: "blog-entries",
    hooks: {
      "astro:config:setup"() {
        try {
          const loaded = loadProfile();
          const descriptions = loadEntries()
            .filter((entry) => !entry.draft)
            .map((entry) => entry.description);
          assertEntries(contentRoot(), homeDescription(loaded, descriptions));
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          process.stderr.write(
            message.endsWith("\n") ? message : `${message}\n`,
          );
          process.exit(1);
        }
      },
    },
  };
}

export default defineConfig({
  site: "https://blog.abindran.com",
  output: "static",
  adapter: cloudflare({
    workerEntryPoint: {
      path: "src/worker.ts",
    },
  }),
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  vite: {
    resolve: {
      alias: {
        "astro:env/server": fileURLToPath(
          new URL("./src/lib/astro-env-server.ts", import.meta.url),
        ),
      },
    },
    plugins: [
      {
        name: "astro-cloudflare-isnode",
        transform(code, id) {
          if (!id.includes("/astro/dist/runtime/server/render/util.js")) {
            return;
          }
          const from =
            'const isNode = typeof process !== "undefined" && Object.prototype.toString.call(process) === "[object process]";';
          const to =
            'const isNode = typeof process !== "undefined" && Object.prototype.toString.call(process) === "[object process]" && !(typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers");';
          if (!code.includes(from)) {
            throw new Error(
              "astro-cloudflare-isnode: Astro isNode source changed; update the patch",
            );
          }
          return code.replace(from, to);
        },
      },
      {
        name: "keystatic-trailing-slash",
        configureServer(server) {
          const handle = (req, _res, next) => {
            const url = req.url ?? "";
            const [path, query] = url.split("?");
            if (
              (path.startsWith("/api/keystatic") ||
                path.startsWith("/keystatic")) &&
              path.length > 1 &&
              !path.endsWith("/")
            ) {
              req.url = `${path}/${query === undefined ? "" : `?${query}`}`;
            }
            next();
          };
          return () => {
            server.middlewares.stack.unshift({ route: "", handle });
          };
        },
      },
      {
        name: "cms-asset-cors",
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const path = (req.url ?? "").split("?")[0] ?? "";
            if (/^\/cms\.[a-f0-9]+\.(css|js)$/.test(path)) {
              res.setHeader("Access-Control-Allow-Origin", "*");
            }
            next();
          });
        },
      },
    ],
  },
  integrations: [
    expressiveCode({
      themes: ["github-light", "github-dark"],
      useDarkModeMediaQuery: true,
      themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
      styleOverrides: {
        borderColor: "currentColor",
        codeBackground: "transparent",
        frames: {
          shadowColor: "transparent",
          editorBackground: "transparent",
          editorTabBarBackground: "transparent",
          editorTabBarBorderColor: "currentColor",
          terminalBackground: "transparent",
          terminalTitlebarBackground: "transparent",
          terminalTitlebarBorder: "currentColor",
          terminalTitlebarForeground: "currentColor",
          frameBoxShadow: "transparent",
        },
      },
    }),
    mdx(),
    react(),
    {
      name: "keystatic-repo-root",
      hooks: {
        "astro:config:setup"(options) {
          const injectRoute = options.injectRoute;
          options.injectRoute = (route) => {
            if (route.pattern === "/api/keystatic/[...params]") {
              return;
            }
            return injectRoute(route);
          };
          return keystatic().hooks["astro:config:setup"]?.(options);
        },
      },
    },
    blogEntries(),
  ],
  env: {
    schema: {
      KEYSTATIC_GITHUB_CLIENT_ID: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      KEYSTATIC_GITHUB_CLIENT_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      KEYSTATIC_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
  markdown: {
    remarkPlugins: [remarkMath, remarkDiagrams, remarkSandbox],
  },
});
