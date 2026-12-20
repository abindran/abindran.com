import { defineConfig } from "astro/config";
import { assertProjects, projectsRoot } from "./src/lib/projects.ts";

function mainProjects() {
  return {
    name: "main-projects",
    hooks: {
      "astro:config:setup"() {
        try {
          assertProjects(projectsRoot());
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
  site: "https://abindran.com",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  integrations: [mainProjects()],
});
