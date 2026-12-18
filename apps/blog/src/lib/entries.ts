import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A content collection this feature renders.
 */
export type EntryKind = "post" | "note" | "series" | "chapter";

/**
 * One parsed content file.
 */
export interface ContentEntry {
  readonly kind: EntryKind;
  readonly file: string;
  readonly slug: string;
  readonly series: string | null;
  readonly title: string;
  readonly description: string;
  readonly publishedAt: string;
  readonly updatedAt: string | null;
  readonly tags: readonly string[];
  readonly draft: boolean;
  readonly order: number | null;
  readonly body: string;
}

/**
 * One homepage or index card.
 */
export interface FeedCard {
  readonly kind: "post" | "note" | "series";
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly path: string;
  readonly chapters: number | null;
  readonly tags: readonly string[];
}

/**
 * Finds the repository root by walking up to `pnpm-workspace.yaml`.
 *
 * @param start - Directory to start from.
 * @returns The repository root, or `start` when the file is absent.
 */
export function repoRoot(start: string = process.cwd()): string {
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
 * Resolves the blog content root.
 *
 * @param env - Environment that may set `BLOG_CONTENT_ROOT`.
 * @param cwd - Directory a relative override is resolved from.
 * @returns The content directory.
 */
export function contentRoot(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): string {
  const override = env["BLOG_CONTENT_ROOT"];
  if (override !== undefined && override !== "") {
    return isAbsolute(override) ? override : resolve(cwd, override);
  }
  return join(repoRoot(cwd), "apps", "blog", "src", "content");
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

/**
 * Parses the YAML subset used by blog content files.
 *
 * @param source - YAML text without the document markers.
 * @returns A record of scalars and string lists.
 */
export function parseYaml(source: string): Record<string, unknown> {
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

/**
 * Splits an MDX document into frontmatter and body.
 *
 * @param source - The file text.
 * @returns The parsed frontmatter and the body.
 */
export function parseMdx(source: string): {
  readonly data: Record<string, unknown>;
  readonly body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (match === null) {
    return { data: {}, body: source };
  }
  return { data: parseYaml(match[1] ?? ""), body: match[2] ?? "" };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asTags(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function buildEntry(
  kind: EntryKind,
  file: string,
  slug: string,
  data: Record<string, unknown>,
  body: string,
  series: string | null,
): ContentEntry {
  const updated = data["updatedAt"];
  const order = data["order"];
  return {
    kind,
    file,
    slug,
    series:
      series ?? (typeof data["series"] === "string" ? data["series"] : null),
    title: asString(data["title"]),
    description: asString(data["description"]),
    publishedAt: asString(data["publishedAt"]),
    updatedAt: typeof updated === "string" ? updated : null,
    tags: asTags(data["tags"]),
    draft: data["draft"] === true,
    order: typeof order === "number" ? order : null,
    body,
  };
}

function readMdx(
  kind: EntryKind,
  directory: string,
  root: string,
  seriesFromPath: boolean,
): ContentEntry[] {
  if (!existsSync(directory)) {
    return [];
  }
  const entries: ContentEntry[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    )) {
      const path = join(dir, name.name);
      if (name.isDirectory()) {
        walk(path);
        continue;
      }
      if (!name.name.endsWith(".mdx")) {
        continue;
      }
      const source = readFileSync(path, "utf8");
      const { data, body } = parseMdx(source);
      const relativePath = relative(directory, path).replaceAll("\\", "/");
      const slug = relativePath.replace(/\.mdx$/, "");
      const series = seriesFromPath ? (slug.split("/")[0] ?? null) : null;
      const leaf = slug.split("/").at(-1) ?? slug;
      entries.push(
        buildEntry(
          kind,
          relative(root, path).replaceAll("\\", "/"),
          leaf,
          data,
          body,
          series,
        ),
      );
    }
  };
  walk(directory);
  return entries;
}

function readSeries(directory: string, root: string): ContentEntry[] {
  if (!existsSync(directory)) {
    return [];
  }
  const entries: ContentEntry[] = [];
  for (const name of readdirSync(directory).sort()) {
    if (!name.endsWith(".yaml") && !name.endsWith(".yml")) {
      continue;
    }
    const path = join(directory, name);
    const data = parseYaml(readFileSync(path, "utf8"));
    const slug = name.replace(/\.ya?ml$/, "");
    entries.push(
      buildEntry(
        "series",
        relative(root, path).replaceAll("\\", "/"),
        slug,
        data,
        "",
        null,
      ),
    );
  }
  return entries;
}

/**
 * Loads every content file under a content root.
 *
 * @param root - The content root. Defaults to {@link contentRoot}.
 * @returns Posts, notes, series, and chapters.
 */
export function loadEntries(root: string = contentRoot()): ContentEntry[] {
  return [
    ...readMdx("post", join(root, "posts"), root, false),
    ...readMdx("note", join(root, "notes"), root, false),
    ...readSeries(join(root, "series"), root),
    ...readMdx("chapter", join(root, "chapters"), root, true),
  ];
}

/**
 * The sort key for a post, note, chapter, or series file.
 *
 * @param entry - The content entry.
 * @returns `updatedAt` when set, otherwise `publishedAt`.
 */
export function ownKey(entry: ContentEntry): string {
  return entry.updatedAt ?? entry.publishedAt;
}

/**
 * Canonical path of an entry.
 *
 * @param entry - The content entry.
 * @returns The trailing-slash path.
 */
export function entryPath(entry: ContentEntry): string {
  if (entry.kind === "post") {
    return `/posts/${entry.slug}/`;
  }
  if (entry.kind === "note") {
    return `/notes/${entry.slug}/`;
  }
  if (entry.kind === "series") {
    return `/series/${entry.slug}/`;
  }
  return `/series/${entry.series ?? ""}/${entry.slug}/`;
}

function publishedChapters(
  entries: readonly ContentEntry[],
  series: string,
): ContentEntry[] {
  return entries
    .filter(
      (entry) =>
        entry.kind === "chapter" && entry.series === series && !entry.draft,
    )
    .sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.slug < b.slug ? -1 : 1),
    );
}

/**
 * Sort key of a series card.
 *
 * @param series - The series entry.
 * @param chapters - Published chapters of that series.
 * @returns The maximum of the series key and each chapter key.
 */
export function seriesSortKey(
  series: ContentEntry,
  chapters: readonly ContentEntry[],
): string {
  const keys = [ownKey(series), ...chapters.map((chapter) => ownKey(chapter))];
  return [...keys].sort().at(-1) ?? ownKey(series);
}

/**
 * Homepage cards. A chapter is not a row. A series with no published
 * chapter is omitted.
 *
 * @param entries - Every loaded entry.
 * @returns Cards newest first, ties broken by canonical path.
 */
export function feedCards(entries: readonly ContentEntry[]): FeedCard[] {
  const cards: FeedCard[] = [];
  for (const entry of entries) {
    if (entry.draft) {
      continue;
    }
    if (entry.kind === "chapter") {
      continue;
    }
    if (entry.kind === "series") {
      const chapters = publishedChapters(entries, entry.slug);
      if (chapters.length === 0) {
        continue;
      }
      cards.push({
        kind: "series",
        title: entry.title,
        description: entry.description,
        date: seriesSortKey(entry, chapters),
        path: entryPath(entry),
        chapters: chapters.length,
        tags: entry.tags,
      });
      continue;
    }
    cards.push({
      kind: entry.kind,
      title: entry.title,
      description: entry.description,
      date: ownKey(entry),
      path: entryPath(entry),
      chapters: null,
      tags: entry.tags,
    });
  }
  return cards.sort(
    (a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path),
  );
}

/**
 * Tag counts for published posts, notes, chapters, and series.
 *
 * @param entries - Every loaded entry.
 * @returns Tags in code-point order with their counts.
 */
export function tagCounts(
  entries: readonly ContentEntry[],
): readonly { readonly tag: string; readonly count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    if (entry.draft) {
      continue;
    }
    for (const tag of entry.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([tag, count]) => ({ tag, count }));
}

/**
 * Entries that carry a tag, in feed order.
 *
 * @param entries - Every loaded entry.
 * @param tag - The tag slug.
 * @returns Matching published entries.
 */
export function entriesForTag(
  entries: readonly ContentEntry[],
  tag: string,
): ContentEntry[] {
  const cards = feedCards(entries);
  const seriesDates = new Map(
    cards
      .filter((card) => card.kind === "series")
      .map((card) => [card.path, card.date]),
  );
  return entries
    .filter((entry) => !entry.draft && entry.tags.includes(tag))
    .sort((a, b) => {
      const aDate =
        a.kind === "series"
          ? (seriesDates.get(entryPath(a)) ?? ownKey(a))
          : ownKey(a);
      const bDate =
        b.kind === "series"
          ? (seriesDates.get(entryPath(b)) ?? ownKey(b))
          : ownKey(b);
      return (
        bDate.localeCompare(aDate) || entryPath(a).localeCompare(entryPath(b))
      );
    });
}

const FIXED_TITLES = [
  "blog.abindran.com",
  "Series",
  "Tags",
  "Search",
  "Check your email",
  "Subscription confirmed",
  "Confirmation failed",
  "Subscription not accepted",
  "Try again later",
] as const;

const FIXED_DESCRIPTIONS = [
  "Published series.",
  "Tags on published entries.",
  "Search published entries.",
  "Check your email to confirm.",
  "Your subscription is confirmed.",
  "This confirmation link is not valid.",
  "Enter a valid email address.",
  "The signup could not be sent. Try again later.",
] as const;

function validDay(value: string): boolean {
  if (!DAY.test(value)) {
    return false;
  }
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function blogLine(file: string, reason: string): string {
  return `blog: ${file}: ${reason}`;
}

/**
 * Collects content failures for a content root.
 *
 * @param root - The content root.
 * @param homeDescription - The homepage meta description.
 * @returns `blog:` lines. Empty when the content is valid.
 */
export function collectEntryErrors(
  root: string = contentRoot(),
  homeDescription = "blog.abindran.com home page.",
): string[] {
  const entries = loadEntries(root);
  const errors: string[] = [];
  const titles = new Map<string, string[]>();
  const descriptions = new Map<string, string[]>();
  const add = (
    map: Map<string, string[]>,
    value: string,
    file: string,
  ): void => {
    if (value === "") {
      return;
    }
    map.set(value, [...(map.get(value) ?? []), file]);
  };
  for (const title of FIXED_TITLES) {
    add(titles, title, "");
  }
  for (const description of FIXED_DESCRIPTIONS) {
    add(descriptions, description, "");
  }
  add(descriptions, homeDescription, "");
  for (const tag of tagCounts(entries)) {
    add(titles, `Tag: ${tag.tag}`, "");
    add(descriptions, `Entries tagged ${tag.tag}.`, "");
  }
  const seriesSlugs = new Set(
    entries
      .filter((entry) => entry.kind === "series")
      .map((entry) => entry.slug),
  );
  const orders = new Map<string, Map<number, string>>();
  for (const entry of entries) {
    if (!SLUG.test(entry.slug) || entry.slug.length > 80) {
      errors.push(blogLine(entry.file, "invalid slug"));
    }
    if (!validDay(entry.publishedAt)) {
      errors.push(blogLine(entry.file, "invalid date"));
    }
    if (entry.updatedAt !== null && !validDay(entry.updatedAt)) {
      errors.push(blogLine(entry.file, "invalid date"));
    }
    if (
      entry.updatedAt !== null &&
      entry.publishedAt !== "" &&
      entry.updatedAt < entry.publishedAt
    ) {
      errors.push(blogLine(entry.file, "updatedAt before publishedAt"));
    }
    add(titles, entry.title, entry.file);
    add(descriptions, entry.description, entry.file);
    if (entry.kind === "chapter") {
      if (entry.series === null || !seriesSlugs.has(entry.series)) {
        errors.push(blogLine(entry.file, "unknown series"));
      }
      if (entry.order === null) {
        continue;
      }
      const key = entry.series ?? "";
      const seen = orders.get(key) ?? new Map<number, string>();
      const previous = seen.get(entry.order);
      if (previous !== undefined) {
        errors.push(blogLine(entry.file, "duplicate order"));
      } else {
        seen.set(entry.order, entry.file);
        orders.set(key, seen);
      }
    }
  }
  const emitDuplicates = (map: Map<string, string[]>, reason: string): void => {
    for (const files of map.values()) {
      const real = files.filter((file) => file !== "");
      if (files.length > 1) {
        for (const file of real) {
          errors.push(blogLine(file, reason));
        }
      }
    }
  };
  emitDuplicates(titles, "duplicate title");
  emitDuplicates(descriptions, "duplicate description");
  return errors;
}

/**
 * Writes content failures to stderr and exits the process.
 *
 * @param root - The content root.
 * @param homeDescription - The homepage meta description.
 */
export function assertEntries(
  root: string = contentRoot(),
  homeDescription = "blog.abindran.com home page.",
): void {
  const errors = collectEntryErrors(root, homeDescription);
  if (errors.length === 0) {
    return;
  }
  for (const line of errors) {
    process.stderr.write(`${line}\n`);
  }
  process.exit(1);
}

/**
 * Published series that have at least one published chapter, in feed order.
 *
 * @param entries - Every loaded entry.
 * @returns Series entries.
 */
export function publishedSeries(
  entries: readonly ContentEntry[],
): ContentEntry[] {
  const cards = new Map(
    feedCards(entries)
      .filter((card) => card.kind === "series")
      .map((card) => [card.path, card]),
  );
  return entries
    .filter((entry) => entry.kind === "series" && cards.has(entryPath(entry)))
    .sort((a, b) => {
      const aCard = cards.get(entryPath(a));
      const bCard = cards.get(entryPath(b));
      return (
        (bCard?.date ?? "").localeCompare(aCard?.date ?? "") ||
        entryPath(a).localeCompare(entryPath(b))
      );
    });
}

/**
 * Published chapters of a series in `order` ascending.
 *
 * @param entries - Every loaded entry.
 * @param series - The series slug.
 * @returns The chapters.
 */
export function chaptersOf(
  entries: readonly ContentEntry[],
  series: string,
): ContentEntry[] {
  return publishedChapters(entries, series);
}

/**
 * Page paths that the blog sitemap adds for published content and tags.
 *
 * @param entries - Every loaded entry.
 * @returns Trailing-slash paths.
 */
export function contentPaths(entries: readonly ContentEntry[]): string[] {
  const paths = new Set<string>();
  for (const entry of entries) {
    if (entry.draft) {
      continue;
    }
    if (
      entry.kind === "series" &&
      publishedChapters(entries, entry.slug).length === 0
    ) {
      continue;
    }
    paths.add(entryPath(entry));
  }
  for (const tag of tagCounts(entries)) {
    paths.add(`/tags/${tag.tag}/`);
  }
  return [...paths];
}
