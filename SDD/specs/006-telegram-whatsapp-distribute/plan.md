---
status: Approved
---

# Plan: Telegram distribute and WhatsApp Community helper

## Source spec

[Spec 006 Telegram distribute and WhatsApp Community
helper](spec.md), `status: Delivered` after Gate 12. The
owner's Gate 4 words were the pre-approval that takes
effect once the fresh-context review passes. See
[status](status.md).
PRD: [PRD 006](../../prd/006-telegram-whatsapp-distribute/prd.md),
`status: Delivered`.

This plan adds no work the spec does not require.
Commands, routes, status codes, body shapes, CSRF,
session, limits, and per-platform independence come from
the shipped [002 Distribution](../002-blog-v1/spec.md#distribution)
and the approved Spec Telegram / WhatsApp contracts; they
are not restated here except where this plan names exact
files and steps. Tools come from
[tech stack](../../project/tech-stack.md). Gates come from
[workflow](../../_shared/workflow.md). Git rules come from
[git](../../_shared/skills/git/SKILL.md). Comment rules
come from [AI root](../../AI_ROOT.md): no inline or
explanatory comments; TSDoc on exports only.

Requirements: `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001`. Three IDs. Shipped `REQ-XPOST-001`
through `REQ-XPOST-003` stay; their platform lists and
counts revise at Gate 12 Deliver (step D1).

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
| A | `feature__006_telegram_whatsapp_distribute` | `[FEATURE] Add Telegram distribute and WhatsApp Community helper` | `REQ-TELE-001`, `REQ-TELE-002`, `REQ-WAHELP-001` |

Gate 8 (Implement) is steps I1–I3. Gate 9 (Tests) is
step T1. Gate 12 (Deliver) is step D1. Spec, Plan, Tasks,
and status stay under
`SDD/prd/006-telegram-whatsapp-distribute/` until Gate 12
moves them to
`SDD/specs/006-telegram-whatsapp-distribute/` (same path
rule as 001–005). The PRD stays under `SDD/prd/` and is
not edited after it is `Delivered`.

At the start of Gate 8, set `Current phase: Implement` in
`status.md`. That activates `REQ-TELE-001`,
`REQ-TELE-002`, and `REQ-WAHELP-001` for
`pnpm traceability` while the Spec still lives under
`SDD/prd/` (`scripts/traceability/check.ts` already reads
active `SDD/prd/*/spec.md`). Do not move the Spec to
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
  Do not add a Telegram or WhatsApp npm client. Bot API
  calls use runtime `fetch` only.
- `SDD/design/` stays untouched. `git diff` of
  `SDD/design/` against the implementation base is empty.
- Do not change Dev.to, Hashnode, Medium, X, LinkedIn,
  Bluesky, or Reddit distribute behavior, secrets, limits,
  modes, or OAuth contracts (including
  `005-x-persistent-auth`).
- Do not change body schema keys, CSRF, session, or
  server-rebuilt `canonical_url` rules.
- Do not give Medium, LinkedIn, or Reddit a `Share`
  action.
- Do not call WhatsApp Cloud API, store WhatsApp secrets,
  or use an unofficial linked-device bridge.
- Do not edit Delivered `002-blog-v1` Distribution prose,
  glossary companion-platform lists, or tech-stack
  seven-platform lists before step D1.
- A scratch file used to prove a failure is deleted in
  the same step.
- IF a step needs a direct dependency this plan does not
  name, stop and ask the owner. Do not add it.

### Plan-named files

| Path | Role |
| --- | --- |
| `apps/blog/src/lib/community-announce.ts` | Pure community announcement builder, WhatsApp Share URL helper, Telegram success-URL builder (exports only) |
| `apps/blog/src/lib/distribute.ts` | Append `telegram` then `whatsapp` to `PLATFORMS` / `PLATFORM_META`; two Telegram secrets; configured gate; `publishTelegram`; announcement `text` / `over_limit` / copy-only WhatsApp wiring in `handleDistribute` |
| `apps/blog/src/cms/preview-rows.ts` | Preview counts for announcement platforms; optional tags on `PreviewInput`; WhatsApp Share metadata when the React drawer mirrors CMS chrome |
| `apps/blog/src/cms/previews.tsx` | Keep drawer parity with nine platforms; WhatsApp-only Share control when present |
| `apps/blog/public/cms.js` | Append Telegram / WhatsApp rows; announcement kind + code-point counts; Telegram over-limit Copy pattern; WhatsApp Copy + Share (`wa.me`) |
| `tests/blog/community-announce.test.ts` | Announcement builder, Share URL, success-URL Vitest |
| `tests/blog/distribute.test.ts` | Extend for Telegram outbound / gate / fallback / `over_limit` / CSRF / independence / secret source and WhatsApp copy API |
| `tests/blog/preview.test.ts` | Update platform-count / order assertions for nine platforms and WhatsApp Share chrome markers |
| `automation/blog/preview.spec.ts` | Drawer chrome for Telegram / WhatsApp rows, Share, CSRF; tags `@REQ-TELE-002` / `@REQ-WAHELP-001` — no new browser project |
| `SDD/specs/002-blog-v1/spec.md` | Gate 12 only: Distribution tables / preview counts include `telegram` and `whatsapp`; revise `REQ-XPOST-001`–`003` platform lists without recycling IDs |
| `SDD/project/glossary.md` | Gate 12 only: companion-platform list gains Telegram and WhatsApp |
| `SDD/project/tech-stack.md` | Gate 12 only: companion-platform list gains Telegram and WhatsApp |
| `SDD/prd/006-telegram-whatsapp-distribute/{spec,plan,tasks,status}.md` → `SDD/specs/006-telegram-whatsapp-distribute/` | Gate 12 move |

The API route
`apps/blog/src/pages/api/distribute/[platform].ts` stays
on `secretsFromLocals(context.locals)`; do not reintroduce
direct `process.env["TELEGRAM_…"]` reads in the route.
Unknown platform ids stay HTTP `404` with an empty body.

### Shared expectations

- **Platform order.** After the shipped seven,
  `PLATFORMS` appends exactly `telegram`, then
  `whatsapp`.
- **Community announcement.** Exact Spec construction:
  `title\n\ncompanion\n\ncanonical` plus optional
  `\n\n#tag…` from trimmed tags (single leading `#`
  stripped; `"#"` / `"# "` / empty emit no bare `#`; omit
  the tags block when no tokens remain). Use raw body
  `companion`, not `companionCopy`. Empty companion keeps
  the blank-line separators.
- **Configured gate.** Telegram is configured iff both
  `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are strings
  with `s.trim() !== ""` after `secretsFromLocals`
  resolution (`locals.runtime.env` then `process.env`).
  Partial sets are unconfigured (copy path, no outbound).
- **Trimmed use.** Every Bot API use of a secret MUST
  pass `s.trim()`, not the raw pre-trim value.
- **Request.** `POST`
  `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage`,
  `content-type: application/json`, body
  `{"chat_id":"<trimmed chat id as JSON string>","text":"<announcement>"}`.
  No `parse_mode`. No media, keyboards, or forum-topic
  fields. No unofficial Telegram client.
- **Success URL.** Prefer
  `https://t.me/<user>/<message_id>`, else
  `https://t.me/c/<id>/<message_id>`, else chat deep link
  from trimmed `TELEGRAM_CHAT_ID`, else
  `https://t.me/`. Always a non-empty string on `202`.
  Follow the Spec integer / object / `@` strip rules
  exactly.
- **`over_limit`.** Configured Telegram only: when
  announcement code points `> 4096`, return `400`
  `{ "error": "over_limit", "text", "canonical_url" }`
  with no outbound call. WhatsApp never returns API
  `over_limit`.
- **WhatsApp API.** Always `200` copy with announcement
  `text`. No secrets. No outbound WhatsApp host from the
  server.
- **Share URL.** Product builds exactly
  `https://wa.me/?text=` + `encodeURIComponent(announcement)`.
  Open via `window.open(url, "_blank",
  "noopener,noreferrer")` or
  `<a target="_blank" rel="noopener noreferrer">`. Share
  does not call `POST /api/distribute/whatsapp/` by
  itself; Copy still POSTs then writes response `text` to
  the clipboard.
- **Secret redaction.** Fallback `error` is a short
  non-secret string (for example `telegram 401` or
  `telegram not ok`). It MUST NOT contain
  `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, or the
  token-bearing `api.telegram.org/bot…` URL. IF `fetch`
  throws and `Error.message` includes those, replace
  before returning fallback.
- **Preview counts.** Telegram `N/4096` on the final
  announcement; WhatsApp `N` only (no denominator). Same
  `codePoints` / `[...text].length` rule as shipped X /
  LinkedIn counts.
- **Button labels.** Telegram `Post` (with shipped
  over-limit disable + enabled `Copy`); WhatsApp `Copy`
  plus WhatsApp-only `Share`.

### I1. Pure announcement and URL helpers

Goal: pure, testable helpers for the community
announcement, WhatsApp Share URL, and Telegram success
URL, with no `fetch` and no distribute routing.

At the start of Gate 8, before other I commits, set
`Current phase: Implement` in `status.md`.

Files:

- Create `apps/blog/src/lib/community-announce.ts` with
  exported helpers (TSDoc on exports only):
  - `communityAnnouncement(input): string` — exact export
    name. Accepts `title`, `companion`, `canonical`, and
    `tags: readonly string[]`. Builds the Spec
    announcement string (tag-token rules included).
  - `whatsappShareUrl(announcement: string): string` —
    exact export name. Returns
    `https://wa.me/?text=` +
    `encodeURIComponent(announcement)`.
  - `telegramMessageUrl(result, chatId): string` — exact
    export name. Implements Spec
    [Telegram success URL](spec.md#telegram-success-url)
    given a Bot API `result` object and the trimmed
    `TELEGRAM_CHAT_ID` string. Always returns a non-empty
    string.
- Do not put distribute routing, secrets bag, or `fetch`
  in this file.
- Do not edit `distribute.ts` in this step beyond what is
  required to keep typecheck green (prefer zero edits
  here; wire in I2).

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Manual / temporary call of the three exports against Spec fixtures (deleted before commit if scratch) | Announcement / `wa.me` / `t.me` shapes match Spec examples |
| Search `apps/blog/src/lib/community-announce.ts` for `fetch` / `whatsapp-web` / `baileys` / `telegram` npm imports | No match |
| `git diff -- SDD/design` | Empty |
| `pnpm traceability` | Non-zero once phase is Implement. Expected until T1 |

Requirements: `REQ-TELE-001`, `REQ-WAHELP-001`.

Risk and rollback:

- Tag construction must skip empty remainder after one `#`
  strip so `"#"` / `"# "` never emit a bare `#`.
- Success URL must reject float `message_id` / non-integer
  `chat.id` and fall through when username is only `@`.
- Rollback: revert the I1 commit.

### I2. Wire Telegram and WhatsApp into `distribute.ts`

Goal: platform ids, secrets, configured gate, Telegram
`sendMessage`, announcement `text` / `over_limit`, and
WhatsApp copy-only path.

Files:

- Edit `apps/blog/src/lib/distribute.ts`:
  - Append `"telegram"` then `"whatsapp"` to `PLATFORMS`.
  - Extend `DistributeSecrets` with optional
    `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
  - Add those two names to `SECRET_KEYS` so
    `secretsFromLocals` resolves them with the same
    `locals.runtime.env` → `process.env` preference.
  - Add `PLATFORM_META` entries with mode literal
    `"announcement"` (exact string; not `"article"` or
    `"companion"`):
    - `telegram`: label `Telegram`, button `Post`, mode
      `"announcement"`, limit `4096`.
    - `whatsapp`: label `WhatsApp`, button `Copy`, mode
      `"announcement"`, limit `null`.
  - Update the `handleDistribute` `text` selection so
    `mode === "announcement"` uses
    `communityAnnouncement(...)`; keep
    `mode === "article"` → article and the existing
    companion path for the other seven platforms.
  - Extend `copyOnly` to include `whatsapp` (always
    copy-ready; never API publish).
  - Extend `secretsPresent` with the two-secret trimmed
    Telegram gate. Do not treat WhatsApp as having
    secrets.
  - Build the community announcement once per
    `handleDistribute` call for Telegram / WhatsApp (and
    use it as `text` for those platforms). Keep shipped
    `companionCopy` / article paths for the existing
    seven platforms unchanged.
  - Extend `overApiLimit` (or the Telegram branch before
    publish) so configured Telegram uses announcement
    code points against `4096`. WhatsApp never hits API
    `over_limit`. Existing platform limit checks stay.
  - Export `publishTelegram` (TSDoc on the export) so T1
    can capture outbound shape. Signature accepts:
    announcement text, trimmed secrets (or secrets bag),
    and `fetchImpl`. Inside: `POST` Spec URL with JSON
    string `chat_id` and `text`, no `parse_mode`; on
    remote accept parse payload and return
    `{ url: telegramMessageUrl(result, trimmedChatId) }`;
    on `!response.ok` / `ok !== true` / missing `result`
    throw a short non-secret `Error` (`telegram ${status}`
    / `telegram not ok`). IF constructing the request URL
    could leak into a thrown `Error.message`, catch and
    rethrow a redacted message before
    `handleDistribute`'s fallback.
  - Wire `handleDistribute` Telegram branch to
    `publishTelegram`. WhatsApp stays on the early
    copy-only return with announcement `text`.
  - Do not edit Dev.to / Hashnode / X / Bluesky
    publishers, `authorizeDistribute`, body schema, or
    the API route file except if a type-only import is
    required (prefer none).
  - Do not edit `SDD/specs/002-blog-v1/spec.md` in this
    step.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Search `apps/blog/src/lib/distribute.ts` for `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Present on `DistributeSecrets`, `SECRET_KEYS`, configured gate, and `publishTelegram` |
| `PLATFORMS` ends with `telegram`, `whatsapp` | Holds |
| WhatsApp path never calls `fetchImpl` for a WhatsApp host | Holds |
| `pnpm test` (existing suites) | Existing Dev.to / Hashnode / X / Bluesky / CSRF cases still pass; platform-count assertions that hard-code seven may fail until I3/T1 — expected |
| `git diff -- SDD/design` | Empty |
| `git diff -- SDD/specs` | Empty in this step |

Requirements: `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001`.

Risk and rollback:

- `handleDistribute` currently builds one `text` from
  article or `companionCopy`. Announcement platforms must
  not append a second canonical via `companionCopy`.
- Fallback redaction must cover thrown fetch errors whose
  message includes the token-bearing URL.
- Rollback: revert the I2 commit (and I1 if needed).

### I3. CMS preview drawer chrome

Goal: live CMS drawer lists Telegram and WhatsApp with
Spec counts, Telegram over-limit Copy pattern, and
WhatsApp-only Share.

Files:

- Edit `apps/blog/public/cms.js`:
  - Append Telegram and WhatsApp entries to the local
    `PLATFORMS` array after Reddit, matching Spec labels /
    buttons / limits (`telegram` api true limit 4096;
    `whatsapp` api false, no limit denominator).
  - Add an announcement kind (or equivalent) that counts
    `codePoints(communityAnnouncement(...))` using title,
    companion field, canonical, and `tagsFromForm()`.
  - Telegram over-limit: disable `Post`, show enabled
    `Copy` (shipped API pattern). WhatsApp: never disable
    Copy/Share for length; show `N` only.
  - WhatsApp row: primary `Copy` (existing
    `distribute("whatsapp", …)` → clipboard) plus a
    `Share` control that opens
    `whatsappShareUrl(announcement)` in a new browsing
    context with `noopener,noreferrer`. Share does not
    POST by itself.
  - Do not add `Share` to Medium, LinkedIn, or Reddit.
- Edit `apps/blog/src/cms/preview-rows.ts`:
  - Extend `PreviewInput` with optional
    `tags?: readonly string[]` (default treat as `[]`).
  - For `telegram` / `whatsapp`, set `countLabel` from
    announcement code points (`N/4096` vs `N`), and set
    `overLimit` for Telegram when announcement `> 4096`.
  - Extend `PreviewRow` with optional
    `shareUrl?: string`. Set `shareUrl` only for
    `whatsapp` to `whatsappShareUrl(announcement)`; omit
    it for every other platform (including Medium,
    LinkedIn, and Reddit). `previews.tsx` renders a
    Share control when `shareUrl` is present.
- Edit `apps/blog/src/cms/previews.tsx` only as needed for
  nine platforms and WhatsApp Share; keep shipped layout
  patterns. No design-token invention.
- Prefer importing announcement / Share helpers from
  `community-announce.ts` in TypeScript files. In
  `cms.js`, either duplicate the pure string rules in a
  small local helper that matches Spec exactly, or call a
  shared build if the repo already exposes one to the CMS
  script — do not add a bundler dependency in this step.
  IF duplication is used, T1 must lock both surfaces to
  the same fixtures.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| Search `apps/blog/public/cms.js` for `whatsapp` Share / `wa.me` | Present; Medium/LinkedIn/Reddit still single Copy |
| Search `apps/blog/public/cms.js` for `telegram` | Present with Post / 4096 |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001`.

Risk and rollback:

- Preview counting must use the final announcement, not
  title-only or `companionCopy`.
- Share must not POST; Copy must still POST then
  clipboard.
- Rollback: revert the I3 commit.

### T1. Tests (Gate 9)

Goal: every Spec unit-test verification plan row and
traceability matrix cell is covered with tagged tests.
Do not weaken a requirement so a test passes.

Files:

- Create `tests/blog/community-announce.test.ts`:
  - `[REQ-TELE-001]` / `[REQ-WAHELP-001]` announcement
    builder cases: exact multiline string; leading `#` not
    doubled; `"#"` / `"# "` / empty tags omit bare `#` and
    omit tags block when empty. Lock Spec example tags
    `["linux", "#til"]` →
    `Ship notes\n\nHook line\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til`
    when title/companion/canonical match that fixture.
  - `[REQ-TELE-001]` success URL cases with Spec fixtures:
    `chat.username` `abindran_channel` + `message_id` `42`
    → `https://t.me/abindran_channel/42`; `chat.id`
    `-1001234567890` + `message_id` `7` →
    `https://t.me/c/1234567890/7`; chat fallback from
    trimmed `TELEGRAM_CHAT_ID`; `@` strip / empty user
    fallthrough; float `message_id` rejected; non-integer
    / float `chat.id` fallthrough (no private `t.me/c/`
    branch).
  - `[REQ-WAHELP-001]` Share URL equals
    `https://wa.me/?text=` +
    `encodeURIComponent(announcement)`.
- Edit `tests/blog/distribute.test.ts`:
  - `[REQ-TELE-001]` outbound shape via
    `publishTelegram` / `handleDistribute`: URL ends with
    `/sendMessage`, JSON `chat_id` string + announcement
    `text`, no `parse_mode`; fixed announcement
    `Ship notes\n\nHook\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux`
    with fake Bot API success
    `chat.username` `abindran_channel` and `message_id`
    `42` → `202` `url`
    `https://t.me/abindran_channel/42`; also fake
    `chat.id` `-1001234567890` + `message_id` `7` →
    `https://t.me/c/1234567890/7`;
    `secretsFromLocals` reads both Telegram keys from
    `locals.runtime.env` with `process.env` fallback.
  - `[REQ-TELE-002]` cases: each secret missing / `""` /
    whitespace-only → `200` copy, zero
    `api.telegram.org` calls; remote `401` / `ok: false`
    / missing `result` / thrown fetch with token-bearing
    URL → `200` fallback and `error` excludes secrets and
    `api.telegram.org/bot`; announcement over 4096 →
    `400` `over_limit`, no outbound; mismatched CSRF /
    missing production Keystatic cookie → `401`, no
    outbound; Bluesky publish while Telegram
    unconfigured still yields Bluesky `published` and
    Telegram `copy`.
  - `[REQ-WAHELP-001]` `handleDistribute` whatsapp →
    `200` copy with announcement `text`; capturing
    `fetchImpl` sees zero WhatsApp-host calls.
- Edit `tests/blog/preview.test.ts`: keep existing
  `REQ-XPOST-001` assertions on the shipped seven-platform
  chrome unchanged in meaning until D1 revises XPOST
  lists. Add separate tagged cases for the new rows:
  `[REQ-TELE-001]` / `[REQ-TELE-002]` for Telegram order /
  `N/4096` / over-limit Copy chrome, and
  `[REQ-WAHELP-001]` for WhatsApp order / `N` / Share /
  `wa.me` markers. Platform order after Reddit is
  `telegram`, then `whatsapp`. Do not retag new
  Telegram/WhatsApp behavior as `REQ-XPOST-001` before
  Gate 12.
- Edit `automation/blog/preview.spec.ts`:
  - Update “seven platforms” chrome to include Telegram
    and WhatsApp rows.
  - Assert WhatsApp Copy + Share presence and Share
    target shape (`wa.me` + encoded text) with
    `@REQ-WAHELP-001`.
  - Attach `@REQ-TELE-002` on reachable Telegram row /
    CSRF chrome without adding a new browser project.
- Do not edit Delivered `002` / glossary / tech-stack in
  this step.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm test:coverage` | Exit `0` at or above the shipped coverage floor |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Exit `0` |
| `pnpm build`, then `pnpm e2e` (if preview tags changed) | Exit `0` on shipped browser projects |
| `pnpm traceability` | Exit `0`. `REQ-TELE-001`, `REQ-TELE-002`, and `REQ-WAHELP-001` each have ≥ 1 tagged test |
| `pnpm tokens:check`, `pnpm design:lint`, `pnpm design:drift` | Exit `0` |
| `git diff -- SDD/design` | Empty |

Requirements: `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001`.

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
update shipped Distribution / glossary / tech-stack lists
and move 006 artifacts to `SDD/specs/`. Do not run this
step before I1–T1 are green and the feature pull request
has landed.

Files:

- Edit `SDD/specs/002-blog-v1/spec.md` Distribution /
  preview scenarios so platform tables and “seven”
  counts include `telegram` and `whatsapp` per Spec.
  Leave `REQ-XPOST-001` through `REQ-XPOST-003` IDs in
  place; revise their normative platform lists only.
- Edit `SDD/project/glossary.md` companion-platform list
  to include Telegram and WhatsApp.
- Edit `SDD/project/tech-stack.md` companion-platform
  list to include Telegram and WhatsApp.
- Move `spec.md`, `plan.md`, `tasks.md`, and `status.md`
  from `SDD/prd/006-telegram-whatsapp-distribute/` to
  `SDD/specs/006-telegram-whatsapp-distribute/`. Set Spec
  frontmatter to `status: Delivered`. Update `status.md`
  phase to Deliver and feature `status` to `Delivered`.
- Do not edit `SDD/prd/006-telegram-whatsapp-distribute/prd.md`
  after it is `Delivered`.

Verify:

| Command | Expected |
| --- | --- |
| `pnpm traceability`, `pnpm format:check`, `pnpm design:lint`, `pnpm tokens:check`, `pnpm design:drift`, `pnpm lint` | Exit `0` |
| Search glossary / tech-stack / 002 Distribution for seven-only companion lists that omit Telegram and WhatsApp | No match. Both new platforms are present |

Requirements: `REQ-TELE-001`, `REQ-TELE-002`,
`REQ-WAHELP-001` (Deliver alignment only).

Risk and rollback:

- Editing Delivered 002 / glossary / tech-stack before
  code ships was forbidden by the Spec. This step is
  Gate 12 only.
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
- Creating the Telegram bot, choosing the destination
  `chat_id`, and setting Cloudflare Pages secrets
  `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` on
  `abindran-blog` when direct Telegram publish should run
  in production.
- Pasting or sending WhatsApp Community announcements
  after copy or share.
- Production deploy via the release workflow only.
- Repository settings already required by feature 001:
  squash-only merge, and `CI / ci-pass` as a required
  check.

## Traceability summary

| REQ | Wave step | Gate 9 tests | Projects |
| --- | --- | --- | --- |
| `REQ-TELE-001` | I1, I2, I3, D1 | T1 (`tests/blog/community-announce.test.ts`, `tests/blog/distribute.test.ts`, `tests/blog/preview.test.ts`) | Vitest |
| `REQ-TELE-002` | I2, I3, D1 | T1 (`tests/blog/distribute.test.ts`, `tests/blog/preview.test.ts`, `automation/blog/preview.spec.ts` with `@REQ-TELE-002`) | Vitest, shipped Playwright preview |
| `REQ-WAHELP-001` | I1, I2, I3, D1 | T1 (`tests/blog/community-announce.test.ts`, `tests/blog/distribute.test.ts`, `tests/blog/preview.test.ts`, `automation/blog/preview.spec.ts` with `@REQ-WAHELP-001`) | Vitest, shipped Playwright preview |

`pnpm traceability` is the check that every active ID has
a test and that every test names an active ID. Bot API
and Share URL vectors are Vitest-first; Playwright covers
drawer chrome only.

## Edge cases (locked by Spec; Implement must cover)

- Whitespace-only Telegram secret (`"   "`) → unconfigured
  copy.
- Leading/trailing whitespace on an otherwise valid secret
  → configured; Bot API uses trimmed value.
- Partial secret set (either missing) → copy; no outbound.
- Announcement exactly 4096 code points → API path
  allowed; 4097 → `over_limit` with no outbound.
- Remote non-OK / `ok: false` / missing `result` →
  fallback; `error` redacted.
- Thrown `fetch` whose message includes the token-bearing
  URL → fallback; `error` still redacted.
- Float `message_id` or non-integer / float `chat.id` →
  do not take the message-URL branches; fall through to
  chat deep link (still non-empty on `202` when remote
  accept holds).
- CSRF mismatch / missing production Keystatic cookie →
  `401`; no outbound.
- Bluesky (or Dev.to) success while Telegram unconfigured
  → independent rows.
- Tag `"#"` / `"# "` → no bare `#` token; no tags block
  when empty.
- WhatsApp over any length → Copy and Share stay available;
  no API `over_limit`.
- Share opens `wa.me` only (product-built); no Cloud API
  or bridge.

## Open questions

None. Gate 4 closed the Spec defaults. This plan follows
the approved two-secret trim gate, community announcement
shape, 4096 code-point Telegram limit, success-URL ladder,
`wa.me` Share host, and Gate 12 timing for 002 / glossary /
tech-stack updates.

## Risks

- Setting `Current phase: Implement` activates
  `REQ-TELE-*` / `REQ-WAHELP-*` for traceability before
  T1. That red check is expected until T1. The Spec stays
  under `SDD/prd/` until Gate 12.
- `cms.js` may need a duplicated announcement helper;
  tests must lock parity with `community-announce.ts`.
- Fallback `error` strings must stay status-only so
  redaction tests cannot flake on accidental secret
  substrings in messages.
- Delivered 002 / glossary / tech-stack edits stay
  deferred to D1 so SDD does not claim nine platforms
  before code ships.
- Preview-row / React drawer Share chrome must not invent
  design tokens or redesign CMS layout beyond Spec rows.

`status` values and transitions: [workflow](../../_shared/workflow.md).
