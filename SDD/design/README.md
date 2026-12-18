# Design source

This directory is the only home for design source in SDD.

## Hard rules

- Every design value in code MUST come from this directory.
- The owner supplies token values. An agent MUST NOT invent
  product visual design.
- Tokens live as JSON under `tokens/`. Top-level keys are
  `color`, `fontFamily`, `spacing`, `radius`, `breakpoint`,
  and `zIndex`. Nested keys are token names. Leaf values are
  strings.
- A Node script that uses only Node built-ins MUST read that
  JSON and write generated CSS custom properties and the
  Tailwind theme bridge under a generated path the app
  imports. NEVER hand-edit the generated files.
- Component contracts live under `components/` as design-spec
  files. Layout contracts live under `layouts/` as design-spec
  files.
- Application and style code MUST use the generated custom
  properties or Tailwind theme keys. NEVER hard-code a token
  value.
- Stylelint `declaration-strict-value` MUST fail on
  `color`, `background-color`, `font-family`, and `z-index`
  when the value is not a custom property from the generated
  file. Spacing, radius, and breakpoint values enter code only
  through the generated Tailwind theme; a hard-coded length or
  breakpoint in app or style code outside that generated file
  MUST fail CI.
- Until the owner supplies values, `tokens/` MAY hold JSON
  objects that include the required top-level keys with empty
  objects as values. The placeholder page may render without
  visual tokens. It still MUST NOT hard-code design values.

The token file is [tokens.json](tokens/tokens.json). Today each
required key is an empty object.

## Specs

Write a design spec from
[design-spec](../_shared/templates/design-spec.md).
Path: `SDD/design/components/<name>.md` or
`SDD/design/layouts/<name>.md`.

## DESIGN.md and tokens.json

[DESIGN.md](DESIGN.md) is the Google Labs design document.
Lint it with `npx @google/design.md lint SDD/design/DESIGN.md`.
Its token tree, once the owner supplies values, uses the
Google Labs groups `colors`, `typography`, `rounded`,
`spacing`, `motion`, and `components`.

[tokens.json](tokens/tokens.json) is the file the Node
codegen script reads. Its groups are the hard-rule keys
above.

The two files are a pair. `DESIGN.md` is the prose and the
linted design document agents read. `tokens.json` is the
codegen input. The owner supplies both. An agent MUST NOT
fill either file with invented values.

| `tokens.json` | `DESIGN.md` |
| --- | --- |
| `color` | `colors` |
| `fontFamily` | `typography` |
| `spacing` | `spacing` |
| `radius` | `rounded` |
| `breakpoint` | Layout prose. Not a Google Labs token group. |
| `zIndex` | Elevation prose. Not a Google Labs token group. |

A value that exists in only one file is incomplete. CI lints
`DESIGN.md` and generates code from `tokens.json`. Until the
owner supplies values, `DESIGN.md` says the tokens are
pending and `tokens.json` keeps empty objects.

## AI design skills

For UI work, use one persistent source, one generation skill,
one refinement skill, and a screenshot check. Do not stack a
second generation skill.

1. Persistent source. Read [DESIGN.md](DESIGN.md) and
   [tokens.json](tokens/tokens.json) before any UI work.
2. Generation. Anthropic `frontend-design` only:
   <https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md>.
3. Refinement. One audit pass. `Impeccable`
   (<https://github.com/pbakaus/impeccable>) or Vercel
   `web-design-guidelines`
   (<https://github.com/vercel-labs/agent-skills>).
   The audit does not generate a second design.
4. Verification. At the end of UI work, run Playwright,
   capture screenshots, and review them. Include the mobile
   Safari / iOS viewport from
   [tech stack](../project/tech-stack.md).

The generation skill MUST follow the owner-supplied tokens
and `DESIGN.md`. It MUST NOT invent a palette, a typeface,
a radius, a spacing scale, or a z-index. IF those values are
still empty, THEN stop and ask the owner.
