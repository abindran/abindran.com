import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { parse as parseYaml } from "yaml";

/**
 * One project link.
 */
export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

/**
 * One featured project.
 */
export interface Project {
  readonly file: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly links: readonly ProjectLink[];
  readonly order: number;
  readonly draft: boolean;
}

const HTTPS = /^https:\/\//;

function repoRoot(start: string = process.cwd()): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) {
      return resolve(start);
    }
    dir = parent;
  }
}

/**
 * Resolves the featured projects directory.
 *
 * @param env - Environment that may set `MAIN_PROJECTS_ROOT`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The projects directory.
 */
export function projectsRoot(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  const override = env["MAIN_PROJECTS_ROOT"];
  if (override !== undefined && override !== "") {
    return isAbsolute(override) ? override : resolve(cwd, override);
  }
  return join(repoRoot(cwd), "apps", "main", "src", "content", "projects");
}

function parseProjectYaml(source: string): Record<string, unknown> {
  const data = parseYaml(source);
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return {};
  }
  return data as Record<string, unknown>;
}

function mainLine(file: string, reason: string): string {
  return `main: ${file}: ${reason}`;
}

/**
 * Loads every project YAML file from a directory.
 *
 * @param root - Projects directory.
 * @returns Parsed projects.
 */
export function loadProjects(root: string = projectsRoot()): Project[] {
  if (!existsSync(root)) {
    return [];
  }
  const projects: Project[] = [];
  for (const name of readdirSync(root).sort((a, b) =>
    a < b ? -1 : a > b ? 1 : 0,
  )) {
    if (!name.endsWith(".yaml")) {
      continue;
    }
    const path = join(root, name);
    const slug = name.replace(/\.yaml$/, "");
    const data = parseProjectYaml(readFileSync(path, "utf8"));
    const linksRaw = data["links"];
    const links = Array.isArray(linksRaw)
      ? linksRaw.filter(
          (item): item is ProjectLink =>
            item !== null &&
            typeof item === "object" &&
            typeof (item as ProjectLink).label === "string" &&
            typeof (item as ProjectLink).href === "string",
        )
      : [];
    const tagsRaw = data["tags"];
    const tags = Array.isArray(tagsRaw)
      ? tagsRaw.filter((item): item is string => typeof item === "string")
      : [];
    const order = data["order"];
    projects.push({
      file: name,
      slug,
      title: typeof data["title"] === "string" ? data["title"] : "",
      description:
        typeof data["description"] === "string" ? data["description"] : "",
      tags,
      links,
      order: typeof order === "number" ? order : 0,
      draft: data["draft"] === true,
    });
  }
  return projects;
}

/**
 * Published projects sorted by order then slug.
 *
 * @param projects - Every loaded project.
 * @returns Non-draft projects in curated order.
 */
export function publishedProjects(
  projects: readonly Project[],
): readonly Project[] {
  return [...projects]
    .filter((project) => !project.draft)
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
    });
}

/**
 * Collects project content failures.
 *
 * @param root - Projects directory.
 * @returns `main:` failure lines.
 */
export function collectProjectErrors(root: string = projectsRoot()): string[] {
  const projects = loadProjects(root);
  const errors: string[] = [];
  const orders = new Map<number, string>();
  for (const project of projects) {
    if (project.links.length === 0) {
      errors.push(mainLine(project.file, "empty links"));
    }
    for (const link of project.links) {
      if (
        link.label.length < 1 ||
        link.label.length > 40 ||
        !HTTPS.test(link.href)
      ) {
        errors.push(mainLine(project.file, "invalid link"));
        break;
      }
      try {
        const url = new URL(link.href);
        if (url.protocol !== "https:") {
          errors.push(mainLine(project.file, "invalid link"));
          break;
        }
      } catch {
        errors.push(mainLine(project.file, "invalid link"));
        break;
      }
    }
    if (project.order < 1) {
      continue;
    }
    const previous = orders.get(project.order);
    if (previous !== undefined) {
      errors.push(mainLine(project.file, "duplicate order"));
    } else {
      orders.set(project.order, project.file);
    }
  }
  return errors;
}

/**
 * Writes project failures to stderr and exits the process.
 *
 * @param root - Projects directory.
 */
export function assertProjects(root: string = projectsRoot()): void {
  const errors = collectProjectErrors(root);
  if (errors.length === 0) {
    return;
  }
  for (const line of errors) {
    process.stderr.write(`${line}\n`);
  }
  process.exit(1);
}
