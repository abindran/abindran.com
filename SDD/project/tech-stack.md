# Tech stack

The harness may install or run a tool only when this file lists that
tool and its exact version. Exact versions, and any command together
with the tool versions it runs, are written here at the spec gate,
before the spec is approved. A line that says `to be pinned at the
spec gate` is not a version and not a threshold value. Do not invent one. Do not copy pins
from another project.

## Recorded intent

The owner named the product. The version pin for Astro is the App
line below, not this section.

- A static site.
- Posts in Markdown and MDX. See Content.
- Domain: `abindran.com`.

## Runtime

To be pinned at the spec gate.

## App

- Framework: Astro. Version: to be pinned at the spec gate.
- Language and type checker: to be pinned at the spec gate.
- Documentation comments follow `SDD/AI_ROOT.md` (TSDoc on exports
  only) until the owner names another form here and in that file.
- Documentation generator: to be pinned at the spec gate.

## Content

- Markdown. Version: to be pinned at the spec gate.
- MDX. Version: to be pinned at the spec gate.

## UI

To be pinned at the spec gate.

## Tests

Names are decided. Versions are to be pinned at the spec gate.
Layout, cases, locators, and reports are in
[traceability](../_shared/traceability.md). Do not restate them.

- Unit, property, and golden tests: Vitest.
- End-to-end: Playwright, Chromium only.
- Case schema: Zod.
- Coverage threshold: to be pinned at the spec gate.

## Lint

- Lint check: to be pinned at the spec gate.
- Format check: to be pinned at the spec gate.
- A pin must satisfy [the constitution](constitution.md) and the
  comment rule in `SDD/AI_ROOT.md`.

## CI and host

- CI check commands, including the traceability check: to be pinned
  at the spec gate.
- Build command, together with the tool versions it runs: to be
  pinned at the spec gate.
- Install command: to be pinned at the spec gate.
- Host: the provider that serves the site. To be pinned at the spec
  gate. See the blog PRD hosting question.
- Domain: `abindran.com`.
- Registrar: Namecheap. DNS changes are owner-only.

## License

To be pinned at the spec gate.
