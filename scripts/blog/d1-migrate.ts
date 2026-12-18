import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Whether a D1 binding is configured for the blog app.
 *
 * @param root - The repository root.
 * @returns `true` when `apps/blog/wrangler.toml` names `database_id`.
 */
export function bindingConfigured(root: string): boolean {
  const config = join(root, "apps", "blog", "wrangler.toml");
  if (!existsSync(config)) {
    return false;
  }
  return /^database_id\s*=/m.test(readFileSync(config, "utf8"));
}

/**
 * Reads the blog migration SQL.
 *
 * @param root - The repository root.
 * @returns The SQL text.
 */
export function migrationSql(root: string): string {
  return readFileSync(
    join(root, "apps", "blog", "migrations", "0001_init.sql"),
    "utf8",
  );
}

/**
 * Applies the migration when a binding is configured.
 *
 * @param root - The repository root.
 * @param out - Receives status lines.
 * @param run - Executes the SQL. Defaults to Wrangler.
 * @returns The process exit code.
 */
export function migrate(
  root: string,
  out: (line: string) => void = (line) => {
    process.stdout.write(`${line}\n`);
  },
  run: (sql: string) => void = (sql) => {
    const result = spawnSync(
      "pnpm",
      ["exec", "wrangler", "d1", "execute", "abindran-blog", "--file", "-"],
      { cwd: root, input: sql, encoding: "utf8" },
    );
    if (result.status !== 0) {
      throw new Error(result.stderr || "d1 execute failed");
    }
  },
): number {
  if (!bindingConfigured(root)) {
    out("d1:migrate: DB binding is not configured");
    return 0;
  }
  run(migrationSql(root));
  out("d1:migrate: applied");
  return 0;
}

const invoked = process.argv[1];
if (invoked !== undefined && import.meta.url === pathToFileURL(invoked).href) {
  process.exitCode = migrate(process.cwd());
}
