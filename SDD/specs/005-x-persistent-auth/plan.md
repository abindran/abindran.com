---
status: Approved
---

# Plan: Persistent X OAuth 1.0a for distribute

## Source spec

[Spec 005 Persistent X OAuth 1.0a](spec.md),
`status: Delivered` after Gate 12. The owner's Gate 4
words were `Approved` on 2026-12-20. See
[status](status.md).
PRD: [PRD 005](../../prd/005-x-persistent-auth/prd.md),
`status: Delivered`.

This plan adds no work the spec does not require.
Commands, routes, status codes, body shapes, CSRF,
session, limits, and per-platform independence come from
the shipped [002 Distribution](../002-blog-v1/spec.md#distribution)
and the approved Spec X OAuth 1.0a contract; they are not
restated here except where this plan names exact files and
steps. Tools come from
[tech stack](../../project/tech-stack.md). Gates come from
[workflow](../../_shared/workflow.md). Git rules come from
[git](../../_shared/skills/git/SKILL.md). Comment rules
come from [AI root](../../AI_ROOT.md): no inline or
explanatory comments; TSDoc on exports only.

Requirements: `REQ-XAUTH-001`, `REQ-XAUTH-002`. Two IDs.
Shipped `REQ-XPOST-001` through `REQ-XPOST-003` stay;
only the X credential mechanism changes.

## Approach

### Gates and ordering

After the owner approves this plan at Gate 6, Gate 7
(Tasks) splits it into ordered tasks in `tasks.md`, each
naming a requirement ID, from the
[tasks template](../../_shared/templates/tasks.md). This
plan does not write `tasks.md`. Gate 8 does not start
before Gate 7 is done.

One implementation pull request after Gate 7:

| Wave | Branch | Pull request title | Requirements |
| --- | --- | --- | --- |
| A | `feature__005_x_persistent_auth` | `[FEATURE] Persist X distribute auth with OAuth 1.0a` | `REQ-XAUTH-001`, `REQ-XAUTH-002` |

Gate 8 (Implement) is steps I1 and I2. Gate 9 (Tests) is
step T1. Gate 12 (Deliver) is step D1. Spec, Plan, Tasks,
and status stay under `SDD/prd/005-x-persistent-auth/`
until Gate 12 moves them to
`SDD/specs/005-x-persistent-auth/` (same path rule as
001–004). The PRD stays under `SDD/prd/` and is not edited
after it is `Delivered`.

At the start of Gate 8, set `Current phase: Implement` in
`status.md`. That activates `REQ-XAUTH-001` and
`REQ-XAUTH-002` for `pnpm traceability` while the Spec
still lives under `SDD/prd/`
(`scripts/traceability/check.ts` already reads active
`SDD/prd/*/spec.md`). Do not move the Spec to
`SDD/specs/` before Gate 12.

Nothing is pushed until the T1 verify table is green. The
feature pull request opens at Gate 11, per
[git](../../_shared/skills/git/SKILL.md). Tests ship in
the same pull request as the implementation, per
[traceability](../../_shared/traceability.md).
`scripts/traceability/check.ts` is not modified.

### Working rules

- One commit per step. `git status` shows only that
  step's files before the commit.
- No inline or explanatory comments. TSDoc on exports
  only when an export needs a public contract note.
- No new dependency. Exact versions stay. No `^` or `~`.
  Do not add an npm OAuth helper. Signing uses Web Crypto
  `crypto.subtle` only (HMAC / SHA-1). Do not import Node
  `crypto`.
- `SDD/design/` stays untouched. `git diff` of
  `SDD/design/` against the implementation base is empty.
- Do not change Dev.to, Hashnode, Medium, LinkedIn,
  Bluesky, or Reddit distribute behavior, secrets, limits,
  or modes.
- Do not change `PLATFORMS`, the route shape
  `POST /api/distribute/<platform>/`, the body schema
  keys, the companion 280 code-point limit, CMS preview
  chrome, or platform button labels.
- Do not add OAuth 2.0 refresh, PKCE, consent UI, or any
  D1/KV/Durable Object token store for X.
- Do not edit Delivered `002-blog-v1` Distribution X auth
  prose before step D1.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a step needs a direct dependency this plan does not
  name, stop and ask the owner. Do not add it.

### Plan-named files

| Path | Role |
| --- | --- |
| `apps/blog/src/lib/x-oauth.ts` | Pure RFC 5849 §3.6 encode + Web Crypto HMAC-SHA1 User Context signer (exports only) |
| `apps/blog/src/lib/distribute.ts` | Four-secret `DistributeSecrets` / `SECRET_KEYS`, trimmed configured gate, exported `publishX` OAuth header wiring + injectable nonce/timestamp; remove `AAAAAAAAAAAAAAAAAAAAA` prefix check and Bearer auth |
| `tests/blog/x-oauth.test.ts` | Known-vector + §3.6 encode Vitest for the pure signer |
| `tests/blog/distribute.test.ts` | Extend for outbound shape, gate, prefix-removed, fallback redaction, `over_limit`, CSRF, independence, secret source |
| `automation/blog/preview.spec.ts` | Keep shipped preview / CSRF chrome; add `@REQ-XAUTH-002` only where an existing reachable case covers it — no new browser project |
| `SDD/specs/002-blog-v1/spec.md` | Gate 12 only: Distribution X paragraph + Owner-only X secret bullet |
| `SDD/prd/005-x-persistent-auth/{spec,plan,tasks,status}.md` → `SDD/specs/005-x-persistent-auth/` | Gate 12 move |

The API route
`apps/blog/src/pages/api/distribute/[platform].ts` stays
on `secretsFromLocals(context.locals)`; do not reintroduce
direct `process.env["X_…"]` reads in the route.

### Shared expectations

- **Configured gate.** X is configured iff
  `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, and
  `X_ACCESS_TOKEN_SECRET` are each a `string` with
  `s.trim() !== ""` after `secretsFromLocals` resolution
  (`locals.runtime.env` then `process.env`). Partial sets
  are unconfigured (copy path, no outbound X call).
- **Trimmed use.** Every signing and header use MUST pass
  `s.trim()`, not the raw pre-trim value.
- **Prefix check removed.** Delete
  `token.startsWith("AAAAAAAAAAAAAAAAAAAAA")` from
  `secretsPresent` / the X path. A token that starts with
  that prefix still takes the API path when all four
  secrets pass the gate.
- **Request.** `POST https://api.x.com/2/tweets`,
  `content-type: application/json`, body
  `{"text":"<companion>"}`, `Authorization` = OAuth 1.0a
  header from the signer. No `Authorization: Bearer`.
- **Success.** `response.ok` and non-empty `data.id` →
  `202` with
  `url: https://x.com/i/web/status/<data.id>`.
- **Secret redaction.** Fallback `error` is a short
  non-secret string (for example `x 401` or
  `x missing id`). It MUST NOT contain any of the four
  secret values, the signing key string, the raw HMAC
  digest, or the `Authorization` header value. Prefer
  status-only messages already used by shipped platforms
  (`x ${status}`); never stringify the outbound headers
  or secrets into `Error` messages.
- **Nonce / timestamp.** Production nonce: at least 16
  chars from `A-Z` `a-z` `0-9`, from
  `crypto.getRandomValues`. Timestamp: floor Unix seconds
  as a decimal string. Tests inject fixed nonce and
  timestamp (or a clock / options bag on the signer) so
  the known vector is deterministic.
- **JSON body excluded from base string.** Only the six
  `oauth_*` protocol parameters participate.

### I1. Pure RFC 5849 Web Crypto signer

Goal: a pure, testable OAuth 1.0a User Context signer that
matches the Spec known-vector table without calling
`fetch`.

At the start of Gate 8, before other I commits, set
`Current phase: Implement` in `status.md`.

Files:

- Create `apps/blog/src/lib/x-oauth.ts` with exported
  helpers (TSDoc on exports only):
  - `rfc5849Encode(value: string): string` — RFC 5849
    §3.6 percent-encoding (UTF-8; unreserved
    `A-Z` `a-z` `0-9` `-` `.` `_` `~`; uppercase hex;
    space → `%20`, `*` → `%2A`).
  - `buildOAuthAuthorizationHeader(input): Promise<string>`
    — exact export name. Accepts trimmed consumer
    key/secret, access token/secret, HTTP method `POST`,
    base URL `https://api.x.com/2/tweets`,
    `oauth_nonce`, and `oauth_timestamp` (both required
    on the input so tests inject the known vector and
    `publishX` supplies production values). Builds the
    six protocol parameters, signature base string,
    signing key
    `${rfc5849Encode(consumerSecret)}&${rfc5849Encode(tokenSecret)}`,
    HMAC-SHA1 via `crypto.subtle.importKey` +
    `crypto.subtle.sign` (`HMAC` / `SHA-1`, UTF-8 key and
    base string), Base64 `oauth_signature`, and the
    exact `Authorization` header shape from the Spec
    (lexicographic parameter order, RFC 5849-encoded
    quoted values, `, ` separators, no `realm`).
  - `oauthNonce(): string` — exact export name.
    Alphanumeric ≥ 16 from `crypto.getRandomValues`,
    used by `publishX` for production nonces.
- Do not put distribute routing, secrets bag, or `fetch`
  in this file.
- Do not edit `distribute.ts` in this step beyond what is
  required to keep typecheck green (prefer zero edits
  here; wire in I2).

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Manual / temporary known-vector call against the export (deleted before commit if scratch) | `oauth_signature` `j2Lbtv7Zrl5OHm0QCLUqFREqouI=` and full Spec `Authorization` header for the normative fixture |
| Search `apps/blog/src/lib/x-oauth.ts` for `from "node:crypto"` / `require("crypto")` / npm oauth | No match |
| `git diff -- SDD/design` | Empty |
| `pnpm traceability` | Non-zero once phase is Implement. Expected until T1 |

Requirements: `REQ-XAUTH-001`.

Risk and rollback:

- `encodeURIComponent` is not RFC 5849 §3.6. Implement
  the encoder explicitly; do not rely on form-urlencoded
  rules.
- Web Crypto HMAC-SHA1 must run in Vitest's environment
  (Node 22+ / Workers-compatible `crypto.subtle`). IF the
  test runner lacks SHA-1 HMAC, stop and ask; do not add
  a Node `crypto` fallback.
- Rollback: revert the I1 commit.

### I2. Wire four-secret gate and `publishX`

Goal: `distribute.ts` treats X as configured only under
the four-secret trimmed gate, signs with the I1 helper,
and drops Bearer + app-only prefix rejection.

Files:

- Edit `apps/blog/src/lib/distribute.ts`:
  - Extend `DistributeSecrets` with optional
    `X_API_KEY`, `X_API_SECRET`, and
    `X_ACCESS_TOKEN_SECRET` (keep `X_ACCESS_TOKEN`).
  - Add those three names to `SECRET_KEYS` so
    `secretsFromLocals` resolves them with the same
    `locals.runtime.env` → `process.env` preference.
  - Replace the X branch of `secretsPresent` with the
    four-secret trimmed gate. Remove
    `token.startsWith("AAAAAAAAAAAAAAAAAAAAA")`.
  - Extend `DistributeInput` with optional
    `oauthNonce?: string` and `oauthTimestamp?: string`
    used only when provided (tests inject the known
    vector; production omits both).
  - Export `publishX` (TSDoc on the export) so T1 can
    post Spec companion text
    `Hello from Abindran Blog.` without depending on
    `companionCopy` appending a canonical URL. Signature
    accepts: companion text, secrets, `fetchImpl`,
    `now: Date`, and optional nonce/timestamp overrides
    (mirror how `publishBluesky` already takes `now`).
    Inside `publishX`: trim the four secrets (gate
    already passed), build body
    `JSON.stringify({ text: companion })`, call
    `buildOAuthAuthorizationHeader` with method `POST`,
    URL `https://api.x.com/2/tweets`,
    `oauth_nonce` = override or `oauthNonce()`,
    `oauth_timestamp` = override or
    `String(Math.floor(now.getTime() / 1000))`, set
    headers `content-type: application/json` and
    `Authorization` to the signer result, and keep the
    success URL
    `https://x.com/i/web/status/<data.id>`.
  - Update the `handleDistribute` X call site from
    `publishX(companion, input.secrets, fetchImpl)` to
    pass `now` and the optional
    `input.oauthNonce` / `input.oauthTimestamp`
    overrides through to `publishX`.
  - On `!response.ok` or missing `data.id`, throw a short
    non-secret `Error` (`x ${status}` / `x missing id`)
    so `handleDistribute`'s shipped catch returns
    fallback without leaking secrets.
  - Do not pass secrets into `error.message` or log the
    `Authorization` header.
- Do not edit Dev.to / Hashnode / Bluesky publishers,
  `authorizeDistribute`, `overApiLimit`, copy-only
  platforms, or the API route file except if a type-only
  import is required (prefer none).
- Do not edit `SDD/specs/002-blog-v1/spec.md` in this
  step.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Search `apps/blog/src/lib/distribute.ts` for `AAAAAAAAAAAAAAAAAAAAA` | No match |
| In `publishX` only: no `Authorization: Bearer` and no ``Bearer ${`` | Holds; Hashnode Bearer elsewhere is unchanged |
| Search `apps/blog/src/lib/distribute.ts` for `X_API_KEY` / `X_ACCESS_TOKEN_SECRET` | Present on `DistributeSecrets`, `SECRET_KEYS`, and the X configured gate / `publishX` |
| `handleDistribute` X branch | Calls `publishX` with `now` and optional oauth nonce/timestamp overrides |
| `pnpm test` (existing suites) | Existing Dev.to / Hashnode / Bluesky / CSRF cases still pass; any X-specific case that assumed Bearer-only may fail until T1 — expected |
| `git diff -- SDD/design` | Empty |
| `git diff -- SDD/specs` | Empty in this step |

Requirements: `REQ-XAUTH-001`, `REQ-XAUTH-002`.

Risk and rollback:

- Cutover: a production blog that still has only the old
  OAuth 2.0 `X_ACCESS_TOKEN` becomes unconfigured for X
  (copy-ready) until the owner sets all four OAuth 1.0a
  secrets. That is required by the Spec; do not keep a
  Bearer fallback.
- Known-vector end-to-end capture in T1 uses the optional
  `DistributeInput.oauthNonce` /
  `DistributeInput.oauthTimestamp` fields. Production
  callers omit them so `publishX` uses `oauthNonce()` and
  `now`-based timestamp. Do not add other production
  knobs.
- Rollback: revert the I2 commit (and I1 if needed).

### T1. Tests (Gate 9)

Goal: every Spec unit-test verification plan row and
traceability matrix cell is covered with tagged tests.
Do not weaken a requirement so a test passes.

Files:

- Create `tests/blog/x-oauth.test.ts`, tagged
  `[REQ-XAUTH-001]`:
  - Assert `rfc5849Encode("a*b") === "a%2Ab"` and
    `rfc5849Encode("a b") === "a%20b"`.
  - With the Spec known-vector inputs (`test_consumer_key`,
    `test_consumer_secret`, `test_access_token`,
    `test_access_token_secret`, nonce
    `abcdefghijklmnopqrstuvwxyz`, timestamp
    `1700000000`), assert signature base string, signing
    key string, `oauth_signature`
    `j2Lbtv7Zrl5OHm0QCLUqFREqouI=`, and the full
    `Authorization` header exactly as in the Spec table.
- Edit `tests/blog/distribute.test.ts`:
  - Add `[REQ-XAUTH-001]` known-vector outbound case:
    call exported `publishX` with companion exactly
    `Hello from Abindran Blog.`, the four Spec fixture
    secrets, `oauthNonce`
    `abcdefghijklmnopqrstuvwxyz`, `oauthTimestamp`
    `1700000000`, and a capturing `fetchImpl`. Assert
    outbound URL `https://api.x.com/2/tweets`, method
    `POST`, `content-type: application/json`, JSON body
    exactly `{ "text": "Hello from Abindran Blog." }`,
    no Bearer header, and `Authorization` equals the
    Spec known-vector header (`oauth_signature`
    `j2Lbtv7Zrl5OHm0QCLUqFREqouI=`).
  - Add further `[REQ-XAUTH-001]` cases via
    `handleDistribute`: success `data.id` → `202`
    published URL; trimmed `X_ACCESS_TOKEN` starting
    with `AAAAAAAAAAAAAAAAAAAAA` still attempts the API
    path when all four secrets pass;
    `secretsFromLocals` reads all four X keys from
    `locals.runtime.env` with `process.env` fallback.
  - Add `[REQ-XAUTH-002]` cases: each of the four secrets
    missing / `""` / whitespace-only → `200` copy, zero
    `api.x.com` calls; remote `401` / missing id → `200`
    fallback and `error` excludes secret substrings and
    `OAuth ` header material; companion over 280 code
    points → `400` `over_limit`, no outbound; mismatched
    CSRF → `401`, no outbound; Bluesky publish while X
    unconfigured still yields Bluesky `published` and X
    `copy` (keep / adapt the shipped independence shape).
  - Update any existing X assertion that assumed
    Bearer-only or the app-only prefix gate.
- Edit `automation/blog/preview.spec.ts` only to attach
  `@REQ-XAUTH-002` on an existing reachable preview /
  CSRF assertion that already locks shipped chrome. Do
  not add a new browser project or signing E2E.
- Do not edit Delivered `002` in this step.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm test:coverage` | Exit `0` at or above the shipped coverage floor |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm build`, then `pnpm e2e` (if preview tags changed) | Exit `0` on shipped browser projects |
| `pnpm traceability` | Exit `0`. `REQ-XAUTH-001` and `REQ-XAUTH-002` each have ≥ 1 tagged test |
| `pnpm tokens:check`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-XAUTH-001`, `REQ-XAUTH-002`.

Risk and rollback:

- From Implement start until T1 lands,
  `pnpm traceability` is non-zero because the new REQs are
  active without tags. Expected. Do not push until this
  verify table is green.
- Fallback redaction tests MUST use distinctive secret
  substrings that cannot appear in benign status text.
- Rollback: revert the T1 commit.

### D1. Deliver-stage SDD alignment

Goal: after the feature code is verified and merged,
update shipped 002 Distribution X auth prose and move 005
artifacts to `SDD/specs/`. Do not run this step before
I1–T1 are green and the feature pull request has landed.

Files (exact Spec
[SDD alignment](spec.md#sdd-alignment-at-deliver)):

- Edit `SDD/specs/002-blog-v1/spec.md` Distribution: replace
  the X paragraph that describes an OAuth 2.0 user bearer
  and `Authorization: Bearer <X_ACCESS_TOKEN>` with this
  feature's four-secret OAuth 1.0a User Context contract
  (configured gate, Web Crypto HMAC-SHA1 signing, request
  shape, success URL). Update the Owner-only bullet that
  says `X_ACCESS_TOKEN` is a user token, not an app-only
  bearer so it names all four OAuth 1.0a secrets and drops
  the app-only prefix wording. Leave `REQ-XPOST-001`
  through `REQ-XPOST-003` in place.
- Move `spec.md`, `plan.md`, `tasks.md`, and `status.md`
  from `SDD/prd/005-x-persistent-auth/` to
  `SDD/specs/005-x-persistent-auth/`. Set Spec frontmatter
  to `status: Delivered`. Update `status.md` phase to
  Deliver and feature `status` to `Delivered`.
- Do not edit `SDD/prd/005-x-persistent-auth/prd.md` after
  it is `Delivered`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm traceability`, `pnpm format:check`, `pnpm design:lint`, `pnpm tokens:check`, `pnpm design:drift`, `pnpm lint` | Exit `0` |
| Search `SDD/specs/002-blog-v1/spec.md` Distribution for `Authorization: Bearer <X_ACCESS_TOKEN>` / app-only bearer wording on X | No match. Four OAuth 1.0a secret names and User Context signing are present |

Requirements: `REQ-XAUTH-001`, `REQ-XAUTH-002` (Deliver
alignment only).

Risk and rollback:

- Editing Delivered 002 before code ships was forbidden by
  the Spec. This step is Gate 12 only.
- Rollback: revert the D1 commit.

### After Gate 9

- Gate 10. Fresh-context code review, per
  [review](../../_shared/skills/review/SKILL.md). Findings
  go in [status](status.md). The author does not review.
- Gate 11. With verdict Pass, open the feature pull
  request per [git](../../_shared/skills/git/SKILL.md).
  `CI / ci-pass` has to be green. The agent does not merge.
- Gate 12. Run D1. IF the owner merges before that move,
  follow "Merge before cleanup" in
  [git](../../_shared/skills/git/SKILL.md).

## Owner-only

The agent lists these and does not work around them.

- Approve this plan at Gate 6.
- Owner review and squash-merge of the docs plan PR and
  later the feature PR. The agent does not merge.
- Creating the X developer app credentials and setting the
  four Cloudflare Pages secrets
  (`X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`,
  `X_ACCESS_TOKEN_SECRET`) on `abindran-blog` when direct
  X publish should run in production.
- Removing or replacing any leftover OAuth 2.0-only
  `X_ACCESS_TOKEN` bearer after cutover.
- Production deploy via the release workflow only.
- Repository settings already required by feature 001:
  squash-only merge, and `CI / ci-pass` as a required
  check.

## Traceability summary

| REQ | Wave step | Gate 9 tests | Projects |
| --- | --- | --- | --- |
| `REQ-XAUTH-001` | I1, I2, D1 | T1 (`tests/blog/x-oauth.test.ts`, `tests/blog/distribute.test.ts`) | Vitest |
| `REQ-XAUTH-002` | I2, D1 | T1 (`tests/blog/distribute.test.ts`, `automation/blog/preview.spec.ts` with `@REQ-XAUTH-002`) | Vitest, shipped Playwright preview |

`pnpm traceability` is the check that every active ID has
a test and that every test names an active ID. Signing
vectors are Vitest-only.

## Edge cases (locked by Spec; Implement must cover)

- Whitespace-only secret (`"   "`) → unconfigured copy.
- Leading/trailing whitespace on an otherwise valid secret
  → configured; signing uses trimmed value.
- Partial secret set (any one missing) → copy; no outbound.
- `X_ACCESS_TOKEN` beginning with `AAAAAAAAAAAAAAAAAAAAA`
  with the other three secrets present → API path (no
  prefix rejection).
- Companion exactly 280 code points → API path allowed;
  281 → `over_limit` with no outbound.
- Remote non-OK or missing `data.id` → fallback; `error`
  redacted.
- CSRF mismatch / missing production Keystatic cookie →
  `401`; no outbound.
- Bluesky (or Dev.to) success while X unconfigured →
  independent rows.

## Open questions

None. Gate 4 closed the Spec defaults. This plan follows
the approved four-secret trim gate, Web Crypto HMAC-SHA1
signer, known-vector fixture
(`j2Lbtv7Zrl5OHm0QCLUqFREqouI=`), and Gate 12 timing for
002 Distribution updates.

## Risks

- Production cutover leaves X on copy-ready until all four
  OAuth 1.0a secrets are set; there is no Bearer fallback.
- Known-vector determinism needs injectable nonce and
  timestamp without exposing unused production
  configuration surface.
- Vitest must provide `crypto.subtle` HMAC-SHA1; no Node
  `crypto` fallback is allowed.
- Setting `Current phase: Implement` activates
  `REQ-XAUTH-*` for traceability before T1. That red check
  is expected until T1. The Spec stays under `SDD/prd/`
  until Gate 12.
- Delivered 002 X auth edits stay deferred to D1 so SDD
  does not claim OAuth 1.0a before code ships.
- Fallback `error` strings must stay status-only so
  redaction tests cannot flake on accidental secret
  substrings in messages.

`status` values and transitions: [workflow](../../_shared/workflow.md).
