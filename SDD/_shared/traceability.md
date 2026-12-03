# Traceability

- A unit test carries `[REQ-...]` in the test name.
- An end-to-end test carries the `@REQ-...` tag.
- Tests MUST ship in the same pull request as the implementation.
- Every live requirement MUST have at least one test tagged with its REQ ID.
- Every test references a requirement.
- A pull request MUST NOT be opened until the tests for the live
  requirements it implements pass.

The feature that adds the traceability check defines which
requirement IDs are live, and which pull requests implement them.
Do not restate that definition here.
A CI check for this is planned. It is not built yet.

## Layout

Unit, property, and golden tests live in `tests/`.
Playwright lives in `automation/`, not in `tests/`.

`automation/` holds only:

- `cases/`
- `pages/`
- `components/`
- `schema/`
- `registry/`
- `runner/`
- `fixtures/`
- `playwright.config.ts`

`tests/` and `automation/` are not coverage targets.
Unit tests for the schema, the registry, and unknown-name failures
live in `tests/`.

## Cases

A case is YAML. It has:

- `id`, the REQ id
- `name`
- `page`
- `extends`, optional, acyclic, resolved deterministically
- `steps`, each a name plus optional inline data
- `checks`, each a name plus optional inline data and expected values
- `tags`, optional

No selectors in that YAML. No custom-code escape hatch.
An unknown step name or an unknown check name fails.

`schema/` is a strict Zod schema.
`registry/` maps step names and check names explicitly. No reflection.
`runner/` runs one Playwright test per case, Chromium only.

## Locators and reports

Locators use an accessible role and name first.
`data-testid` is only a fallback.
Playwright writes an HTML report only.
Screenshots and traces are kept on failure.
