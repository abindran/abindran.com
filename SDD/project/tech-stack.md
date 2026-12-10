# Tech stack

The owner approved these pins with the words `Approved pins` at
2026-12-10 00:33 UTC (06:03 IST). The harness may install or run a
tool only when this file lists that tool and its exact version. Do
not invent a pin. Do not copy pins from another project.

## Recorded intent

The owner named the product. The Astro version is the App line below.

- A static site.
- Posts in Markdown and MDX. See Content.
- Domain: `abindran.com`.

## Runtime

- Node.js 26.15.0. Pin it in `engines`.
- pnpm 12.28.0. Pin it in `packageManager` as `pnpm@12.28.0`.
- Install command: `pnpm install --frozen-lockfile`.

## App

- Framework: Astro 7.4.14. Static output. No adapter.
- TypeScript 6.0.3. `strict` and `noUncheckedIndexedAccess`. Check
  with `pnpm exec tsc --noEmit`.
- Documentation comments follow `SDD/AI_ROOT.md` (TSDoc on exports
  only).
- Documentation generator: none.
- Syntax highlighting: none beyond the Shiki copy inside Astro
  7.4.14. Do not add a direct Shiki dependency.

## Content

- Markdown: no separate package. Astro 7.4.14 renders it.
- MDX: `@astrojs/mdx` 8.1.6.
- RSS: `@astrojs/rss` 4.0.20.
- Sitemap: `@astrojs/sitemap` 3.7.7.

## UI

None. No CSS framework.

## Tests

Layout, cases, locators, and reports are in
[traceability](../_shared/traceability.md). Do not restate them.

- Unit tests: Vitest 5.1.2 and `@vitest/coverage-v8` 5.1.2.
- Coverage: 100% of lines, branches, functions, and statements under
  `src/`. Test files do not count.
- Integration tests: none.
- End-to-end: `@playwright/test` 1.65.2. Chromium only.
- Case schema: Zod 4.6.7.

## Lint

A pin must satisfy [the constitution](constitution.md) and the
comment rule in `SDD/AI_ROOT.md`. Every lint and format command fails
on any warning.

- ESLint 10.16.0.
- `typescript-eslint` 8.75.0.
- `eslint-plugin-astro` 3.2.3.
- Lint command: `pnpm exec eslint . --max-warnings 0`.
- Prettier 3.10.2.
- `prettier-plugin-astro` 1.1.2.
- Format command: `pnpm exec prettier --check .`.
- Stylelint 18.2.0.
- `stylelint-config-standard` 41.1.0.
- `stylelint-config-html` 2.0.0, using its `/astro` entry.
- `postcss-html` 2.0.1.
- Stylelint command: `pnpm exec stylelint "**/*.{css,astro}" --max-warnings 0`.
- `markdownlint-cli2` 0.24.2.
- Markdown command: `pnpm exec markdownlint-cli2 "**/*.md" "#node_modules"`.
- Pre-commit: lefthook 2.3.2. It runs the ESLint, Prettier, Stylelint,
  and markdownlint commands.

## CI and host

- CI: GitHub Actions on every pull request, in this order:
  1. `pnpm install --frozen-lockfile`
  2. `pnpm exec eslint . --max-warnings 0`
  3. `pnpm exec prettier --check .`
  4. `pnpm exec stylelint "**/*.{css,astro}" --max-warnings 0`
  5. `pnpm exec markdownlint-cli2 "**/*.md" "#node_modules"`
  6. `pnpm exec tsc --noEmit`
  7. `pnpm exec vitest run --coverage`
  8. `pnpm exec playwright test`
  9. `node scripts/traceability.mjs`
  10. `pnpm exec astro build`
- CI does not deploy.
- Build command: `pnpm exec astro build`. Output directory: `dist`.
  The Astro version this command runs is the App pin, 7.4.14.
- Host: Cloudflare Pages. The owner said `Cloudflare Pages` at
  2026-12-10 00:35 UTC (06:05 IST). Build `pnpm exec astro build`,
  output `dist`, Node.js 26.15.0, no adapter. The host deploys
  `main`. CI does not deploy. The owner sets the Namecheap DNS
  records Cloudflare documents.
- Domain: `abindran.com`.
- Registrar: Namecheap. DNS changes are owner-only.

## License

MIT.
