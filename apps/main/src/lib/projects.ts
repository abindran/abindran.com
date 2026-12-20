import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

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

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function coerce(value: string): string | number | boolean {
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  if (/^-?\d+$/.test(value)) {
    return Number(value);
  }
  return value;
}

function parseProjectYaml(source: string): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const lines = source.split(/\r?\n/);
  let index = 0;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (line.trim() === "" || line.trim().startsWith("#")) {
      index += 1;
      continue;
    }
    const field = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
    if (field === null) {
      index += 1;
      continue;
    }
    const key = field[1] ?? "";
    const raw = field[2] ?? "";
    if (raw.trim() === "") {
      if (key === "links") {
        const links: ProjectLink[] = [];
        index += 1;
        let current: { label?: string; href?: string } | null = null;
        while (index < lines.length) {
          const item = lines[index] ?? "";
          if (/^[A-Za-z0-9_]+:/.test(item)) {
            break;
          }
          const start = /^\s+-\s+(?:label:\s*(.*))?$/.exec(item);
          if (start !== null) {
            if (current?.label && current.href) {
              links.push({ label: current.label, href: current.href });
            }
            current = {};
            if ((start[1] ?? "").trim() !== "") {
              current.label = unquote(start[1] ?? "");
            }
            index += 1;
            continue;
          }
          const label = /^\s+label:\s*(.*)$/.exec(item);
          if (label !== null && current !== null) {
            current.label = unquote(label[1] ?? "");
            index += 1;
            continue;
          }
          const href = /^\s+href:\s*(.*)$/.exec(item);
          if (href !== null && current !== null) {
            current.href = unquote(href[1] ?? "");
            index += 1;
            continue;
          }
          if (/^\s+-\s+/.test(item)) {
            index += 1;
            continue;
          }
          break;
        }
        if (current?.label && current.href) {
          links.push({ label: current.label, href: current.href });
        }
        data[key] = links;
        continue;
      }
      const items: string[] = [];
      index += 1;
      while (index < lines.length && /^\s+-\s+/.test(lines[index] ?? "")) {
        items.push(unquote((lines[index] ?? "").replace(/^\s+-\s+/, "")));
        index += 1;
      }
      data[key] = items;
      continue;
    }
    if (raw.trim() === "[]") {
      data[key] = [];
      index += 1;
      continue;
    }
    data[key] = coerce(unquote(raw));
    index += 1;
  }
  return data;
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
