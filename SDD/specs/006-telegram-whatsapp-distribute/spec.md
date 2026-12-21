---
status: Delivered
---

# Spec: Telegram distribute and WhatsApp Community helper

This file is shipped behavior in `SDD/specs/`. The owner
approved it at Gate 4 on 2026-12-21 with the Gate 4 / Gate 6
pre-approval once fresh-context review passes. Gate 12
Deliver moved it here from
`SDD/prd/006-telegram-whatsapp-distribute/` after the
Telegram / WhatsApp implementation. Follow
[workflow](../../_shared/workflow.md).
`REQ-XPOST-001` through `REQ-XPOST-003` remain; their
normative platform lists now include `telegram` and
`whatsapp`.

## Source PRD

[PRD 006 Telegram distribute and WhatsApp Community
helper](../../prd/006-telegram-whatsapp-distribute/prd.md),
`status: Delivered`. The owner's Gate 2 words were
`Approved`. See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). The
distribute route, body schema, CSRF, session, response
table, and per-platform independence come from
[002 Distribution](../002-blog-v1/spec.md#distribution)
and `REQ-XPOST-001`–`003`. This Spec does not restate those
contracts except where Telegram and WhatsApp extend them.

## Platform ids and UI chrome

`PLATFORMS` and `<platform>` routing SHALL gain exactly two
new ids, in this order after the shipped seven:

1. `telegram`
2. `whatsapp`

Unknown platform ids stay HTTP `404` with an empty body, as
shipped. Body schema keys
(`collection`, `slug`, `title`, `markdown`, `tags`,
`companion`), server-rebuilt `canonical_url` rules, CSRF
(`x-abindran-csrf` === `abindran_csrf`), Keystatic session
rules (production), and local `127.0.0.1` / `localhost`
CSRF-without-GitHub-session rules stay as shipped for every
platform including Telegram and WhatsApp.

### Preview drawer rows

| Platform id | Label | Mode | Limit (preview / API) | Primary button | Extra action |
| --- | --- | --- | --- | --- | --- |
| `telegram` | `Telegram` | announcement API when configured | 4096 Unicode code points on the final announcement; API `over_limit` when configured and over | `Post` | none (shipped API over-limit pattern: disable `Post`, show enabled `Copy`) |
| `whatsapp` | `WhatsApp` | copy/share only | show Unicode code-point length of the announcement; no limit denominator; no API `over_limit` | `Copy` | WhatsApp-only `Share` |

Medium, LinkedIn, and Reddit stay single `Copy`. They do
not gain `Share`. Dev.to, Hashnode, Medium, X, LinkedIn,
Bluesky, and Reddit secrets, limits, modes, OAuth, and
responses are unchanged (including
`005-x-persistent-auth`).

The preview row SHALL show the announcement length in
Unicode code points for both new platforms (Telegram as
`N/4096`, WhatsApp as `N` only). Counting uses the same
`codePoints` / `[...text].length` rule as shipped X /
LinkedIn companion counts, applied to the final
announcement string defined below.

## Community announcement text

Telegram publish text, Telegram copy/fallback text,
WhatsApp copy text, and WhatsApp Share `text` SHALL be the
same exact string for a given entry payload. Call that
string the **community announcement**.

### Construction (normative)

Given `title` (string), `companion` (string, the body
`companion` field as submitted — not
`companionCopy`), `canonical` (server-rebuilt
`https://blog.abindran.com` URL), and `tags`
(`readonly string[]`):

1. Build tag tokens: for each element `t` in `tags` in
   order, let `s = t.trim()`; skip when `s === ""`; if `s`
   starts with `#`, drop exactly one leading `#` and set
   `s` to the remainder; skip when the remaining `s` is
   `""` after that drop (so `"#"` and `"# "` never emit a
   bare `#` token); append `#` + the remaining slug
   characters as one token.
2. Let `tagLine` be those tokens joined with a single ASCII
   space ` `.
3. The announcement is:

```text
<title>\n\n<companion>\n\n<canonical>
```

   When `tagLine` is non-empty, append `\n\n` + `tagLine`.

Empty `companion` still keeps the two blank-line separators
(so the shape stays title, blank line, companion, blank
line, canonical). Do not call shipped `companionCopy` for
this string: the canonical URL is already a dedicated
block, and a second append would duplicate it.

Example with tags `["linux", "#til"]`:

```text
Ship notes\n\nHook line\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux #til
```

## Telegram Bot API contract

### Secrets and configured gate

`DistributeSecrets` and `secretsFromLocals` SHALL expose
these two keys (in addition to the unchanged Dev.to,
Hashnode, X, and Bluesky keys):

| Env / secret name | Role |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Bot API token path segment |
| `TELEGRAM_CHAT_ID` | Destination `chat_id` (channel, group, or user) |

**Configured gate (normative, testable).** Telegram is
configured if and only if both of the following hold after
secret resolution from `locals.runtime.env` with
`process.env` fallback (same preference order as shipped
`secretsFromLocals`):

1. The resolved value for `TELEGRAM_BOT_TOKEN` is a
   `string` `s` with `s.trim() !== ""`.
2. The resolved value for `TELEGRAM_CHAT_ID` is a `string`
   `t` with `t.trim() !== ""`.

- `trim` is ECMAScript `String.prototype.trim`.
- A missing key, a non-string value, `""`, or a
  whitespace-only string means Telegram is
  **unconfigured**.
- When configured, every Bot API use of a secret MUST use
  the trimmed string, not the raw pre-trim value.
- Partial sets are unconfigured. There is no partial-API
  path.

Unconfigured Telegram takes the shipped copy path: HTTP
`200`,
`{ "mode": "copy", "status": "copy", "text", "canonical_url" }`,
where `text` is the community announcement, with no
outbound call to `api.telegram.org`.

### Request

WHEN Telegram is configured and the community announcement
is at most 4096 Unicode code points, the handler SHALL:

1. Build the community announcement exactly as above.
2. `POST` to the exact URL
   `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage`
   where `<TELEGRAM_BOT_TOKEN>` is the trimmed token with no
   extra slash encoding beyond placing the raw token
   characters into that path segment (same concatenation
   shape Telegram documents).
3. Set header `content-type` to `application/json`.
4. Set the body to the JSON object
   `{"chat_id":"<TELEGRAM_CHAT_ID>","text":"<announcement>"}`
   where `chat_id` is the trimmed chat id as a JSON string
   (never a JSON number) and `text` is the announcement.
5. SHALL NOT set `parse_mode`, SHALL NOT send media,
   keyboards, or forum-topic fields, and SHALL NOT use any
   unofficial Telegram client library.
6. On remote accept, return HTTP `202`
   `{ "mode": "api", "status": "published", "url": "<success url>" }`
   with `url` from
   [Success URL](#telegram-success-url).

The handler runs on Cloudflare Pages Functions / Workers
with `fetch`. It SHALL NOT store Telegram secrets in D1,
KV, or Durable Objects.

### Telegram success URL

Let `payload` be the parsed JSON body of the Bot API
response when `response.ok` is true. Treat the call as
failed (fallback path) when `payload` is not a non-null
object, when `payload.ok` is not JSON `true`, when
`payload.result` is not a non-null object, or when JSON
parse fails.

Let `result = payload.result`. Prefer a message URL when
enough fields exist; otherwise use a chat deep link. The
returned `url` MUST be a non-empty string.

**Message URL (preferred), in order:**

1. IF `result.message_id` is a finite integer `m` (not a
   float) with `m > 0`, AND `result.chat` is a non-null
   object, AND `result.chat.username` is a string whose
   `trim()` is non-empty, THEN let
   `user = trim(username)` and if `user` starts with `@`
   drop exactly that leading `@`; IF the remaining `user`
   is non-empty, THEN
   `url = "https://t.me/" + user + "/" + String(m)`;
   ELSE do not take this branch (fall through).
2. ELSE IF `result.message_id` is a finite integer `m`
   (not a float) with `m > 0`, AND `result.chat` is a
   non-null object, AND `result.chat.id` is a finite
   integer (not a float) whose decimal string `idStr`
   matches `/^-100\d+$/`, THEN
   `url = "https://t.me/c/" + idStr.slice(4) + "/" + String(m)`.

**Chat deep link (fallback when no message URL):**

Using trimmed `TELEGRAM_CHAT_ID` as `chat`:

1. IF `chat` starts with `@`, THEN
   `url = "https://t.me/" + chat.slice(1)`.
2. ELSE IF `chat` matches `/^-100\d+$/`, THEN
   `url = "https://t.me/c/" + chat.slice(4)`.
3. ELSE IF `chat` matches `/^[A-Za-z][A-Za-z0-9_]{3,}$/`,
   THEN `url = "https://t.me/" + chat`.
4. ELSE `url = "https://t.me/"`.

Remote accept for the `202` path means `response.ok` and
`payload.ok === true` and `result` present. When those hold
but only a chat deep link can be built, still return `202`
with that non-empty chat `url`.

### Errors, limits, auth, and redaction

| Case | HTTP | Body | Outbound Telegram |
| --- | --- | --- | --- |
| Telegram unconfigured | `200` | `{ "mode": "copy", "status": "copy", "text", "canonical_url" }` | none |
| Telegram configured, remote call throws or `!ok` / `ok !== true` / missing `result` | `200` | `{ "mode": "copy", "status": "fallback", "text", "canonical_url", "error" }` | attempted |
| Telegram configured, announcement over 4096 code points | `400` | `{ "error": "over_limit", "text", "canonical_url" }` | none |
| CSRF / session failure | `401` | `{ "error": "unauthorized" }` | none |
| Telegram configured, remote accept | `202` | `{ "mode": "api", "status": "published", "url" }` | yes |

- `text` on copy / fallback / `over_limit` is the community
  announcement. `canonical_url` is the rebuilt canonical.
- `error` on fallback is a short non-secret string (for
  example `telegram 401` or `telegram not ok`). It MUST NOT
  contain `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, or the
  full `api.telegram.org/bot…` URL with the token path.
  IF `fetch` throws and `Error.message` includes the
  token-bearing URL or either secret, THEN the handler
  SHALL replace it with a non-secret string before
  returning fallback (do not echo the raw
  `error.message`).
- One platform's result does not change another's row
  (`REQ-XPOST-003`).

## WhatsApp Community copy/share contract

WhatsApp is always copy/share only. There is no WhatsApp
secret, no Meta Cloud API call, and no unofficial
linked-device bridge (Baileys, whatsapp-web.js, Multi-Device
reverse clients, or equivalents).

### API route

`POST /api/distribute/whatsapp/` SHALL:

1. Enforce the same CSRF / session gate as other platforms.
2. Validate the body as shipped.
3. Build the community announcement.
4. Return HTTP `200`
   `{ "mode": "copy", "status": "copy", "text", "canonical_url" }`
   with `text` equal to that announcement.
5. NEVER return `202` published, NEVER return API
   `over_limit` for WhatsApp, and NEVER call an outbound
   WhatsApp host from the server.

### Share URL (canonical host)

The product-built Share URL SHALL be exactly:

```text
https://wa.me/?text=<urlencoded>
```

where `<urlencoded>` is the ECMAScript
`encodeURIComponent(announcement)` result (UTF-8
percent-encoding of the announcement string). No phone
number path segment. No other query keys.

`https://api.whatsapp.com/send?text=<urlencoded>` with the
same encoded text is an equivalent Share target the owner
may encounter; Implement MUST build and open the `wa.me`
form above. Tests assert the `wa.me` host and `text`
query value.

### CMS Share action

WHEN the owner activates `Share` on the WhatsApp preview
row, the client SHALL open the Share URL in a new browsing
context via either `window.open(url, "_blank",
"noopener,noreferrer")` or an
`<a href="..." target="_blank" rel="noopener noreferrer">`
activation so the owner can pick the WhatsApp Community
manually. Share SHALL NOT call
`POST /api/distribute/whatsapp/` by itself; it uses the
same announcement string the copy path would return.
`Copy` keeps the shipped pattern: call
`POST /api/distribute/whatsapp/` and write that response
`text` to the clipboard.

### SDD alignment (at Deliver)

At Deliver, update
[002 Distribution](../002-blog-v1/spec.md#distribution)
platform tables, preview-drawer counts, route platform
ids, and `REQ-XPOST-001`–`003` normative lists so they
include `telegram` and `whatsapp` without recycling those
REQ IDs. Update the glossary and
[tech stack](../../project/tech-stack.md) companion-platform
lists the same way, and add Telegram Bot API /
WhatsApp copy-share prose plus Owner-only
`TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` bullets in 002.
Gate 12 applied those edits.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-TELE-001

WHEN the owner explicitly triggers companion distribute to
Telegram and both `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_CHAT_ID` pass the configured gate in
[Secrets and configured gate](#secrets-and-configured-gate),
the system shall call
`POST https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage`
from the Cloudflare Pages / Workers runtime with JSON body
fields `chat_id` set to the trimmed `TELEGRAM_CHAT_ID`
string and `text` set to the
[community announcement](#community-announcement-text). The
system shall treat Telegram as configured only under that
two-secret trimmed gate. The system shall NOT use
unofficial Telegram clients and shall NOT set `parse_mode`.
On remote accept, the response shall be `202` with `mode`
`api`, `status` `published`, and a non-empty `url` from
[Telegram success URL](#telegram-success-url). Button label
in the preview drawer is `Post`. Platform id is `telegram`.

- Given Cloudflare Pages secrets `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` are both set to non-empty strings after
  trim, and an announcement within 4096 code points
- When the owner triggers `POST /api/distribute/telegram/`
  with a valid Keystatic session (production) or local CSRF
  pair and a passing `x-abindran-csrf` header
- Then the handler posts `sendMessage` via the official Bot
  API with the announcement JSON body and returns `202`
  with `mode` `api`, `status` `published`, and a non-empty
  message or chat `url`

- Given a fixed announcement
  `Ship notes\n\nHook\n\nhttps://blog.abindran.com/posts/ship-notes/\n\n#linux`
  and a fake Bot API success with
  `chat.username` `abindran_channel` and `message_id` `42`
- When the handler publishes to Telegram
- Then the outbound URL path ends with `/sendMessage`, the
  JSON `text` equals that announcement, `chat_id` is the
  trimmed secret string, and the `202` `url` is
  `https://t.me/abindran_channel/42`

### REQ-TELE-002

IF `TELEGRAM_BOT_TOKEN` or `TELEGRAM_CHAT_ID` fails the
configured gate (missing, non-string, empty, or
whitespace-only after trim), THEN the system shall treat
Telegram as unconfigured and return the shipped copy-ready
response (`200`, `mode` `copy`, `status` `copy`) with the
community announcement as `text`, the rebuilt
`canonical_url`, and no outbound Telegram call. IF the Bot
API call fails after secrets were present, THEN the system
shall return the shipped fallback (`200`, `mode` `copy`,
`status` `fallback`) with copy-ready announcement text and
an `error` that does not include secret values or the
token-bearing Bot API URL. WHILE announcement text exceeds
4096 code points on a configured Telegram path, the system
shall keep returning `400`
`{ "error": "over_limit", "text", "canonical_url" }` with
no outbound call. Keystatic session and CSRF rules on
`POST /api/distribute/<platform>/`, and independent success
or copy-ready results for Dev.to, Hashnode, Medium, X,
LinkedIn, Bluesky, Reddit, and WhatsApp, shall remain as
shipped or as added by this Spec.

- Given one or both Telegram secrets are unset, empty, or
  whitespace-only after trim
- When the owner triggers Telegram distribute with valid
  CSRF / session auth
- Then the response is `200` copy-ready for Telegram, no
  request reaches `api.telegram.org`, and other platforms
  are unaffected

- Given both Telegram secrets pass the configured gate and
  the Bot API returns an error (or `ok: false` / missing
  `result`)
- When the owner triggers Telegram distribute
- Then the response is `200` fallback copy-ready for
  Telegram with a non-secret `error` string, and a separate
  Bluesky or Dev.to trigger in the same session still
  follows its own shipped path

- Given a configured Telegram path and announcement text
  over 4096 code points
- When the owner triggers Telegram distribute
- Then the response is `400` `over_limit` with announcement
  `text` and canonical URL, and no outbound Telegram call
  is made

- Given a production request without a Keystatic session
  cookie, or with mismatched CSRF
- When the owner triggers Telegram distribute
- Then the response is `401` `{ "error": "unauthorized" }`
  and no outbound Telegram call is made

### REQ-WAHELP-001

WHEN the owner expands the CMS Previews distribute drawer
for a post, note, or chapter, the system shall show a
WhatsApp Community row (platform id `whatsapp`, copy/share
only) with the
[community announcement](#community-announcement-text)
preview, the announcement length in Unicode code points,
a `Copy` action, and a WhatsApp-only `Share` action. WHEN
the owner activates Copy, the system shall place that exact
announcement on the clipboard (or return it via the shipped
copy-ready `200` `mode` `copy` `status` `copy` response for
`POST /api/distribute/whatsapp/`). WHEN the owner activates
Share, the system shall open
`https://wa.me/?text=<encodeURIComponent(announcement)>`
in a new browsing context so the owner can pick the
WhatsApp Community manually. The system shall NOT call
WhatsApp Cloud API, shall NOT store WhatsApp secrets, and
shall NOT use an unofficial linked-device bridge. There is
no API `over_limit` hard-fail for WhatsApp; Copy and Share
stay available like other copy-only platforms.

- Given an entry with title, companion, tags, and slug open
  in the CMS
- When the owner expands the Previews distribute drawer
- Then a WhatsApp row shows the Community announcement
  preview (title, hook, canonical URL, optional tags), the
  announcement length in code points, and Copy and Share
  actions

- Given the announcement text is visible
- When the owner activates Copy
- Then the clipboard (or copy-ready API response) contains
  that exact announcement, and no WhatsApp network call is
  made

- Given the announcement text is visible
- When the owner activates Share
- Then the client opens a `wa.me` URL whose `text` query
  parameter is `encodeURIComponent` of that announcement,
  with no Cloud API or linked-device bridge involved

## Unit test verification plan

Tests ship with Implement (Gate 8–9), not in this Gate 3
Spec PR. Follow
[traceability](../../_shared/traceability.md). Planned
coverage:

| Case | Assertion focus | REQ |
| --- | --- | --- |
| Announcement builder | Exact multiline string for title/companion/canonical/tags; leading `#` on a tag is not doubled; `"#"` / `"# "` / empty tags omit a bare `#` token and omit the tags block when no tokens remain | `REQ-TELE-001` / `REQ-WAHELP-001` |
| Outbound Telegram shape | Captured `fetch` sees `POST` URL ending `/sendMessage`, JSON `chat_id` string + `text` announcement, no `parse_mode` | `REQ-TELE-001` |
| Success URL username | Fake `chat.username` + `message_id` → `https://t.me/<user>/<id>` | `REQ-TELE-001` |
| Success URL private | Fake `chat.id` `-1001234567890` + `message_id` `7` → `https://t.me/c/1234567890/7` | `REQ-TELE-001` |
| Success URL chat fallback | Accept without username / usable id → non-empty chat deep link from trimmed `TELEGRAM_CHAT_ID` | `REQ-TELE-001` |
| Configured gate | Each secret missing / `""` / whitespace-only → `200` copy, zero `api.telegram.org` calls; both present → API path attempted | `REQ-TELE-002` |
| Fallback redaction | Fake Telegram `401` / `ok: false` → `200` fallback; `error` excludes `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `api.telegram.org/bot`. Also: rejected `fetch` whose `Error.message` contains the token-bearing request URL and chat id → `200` fallback whose `error` still excludes those secrets | `REQ-TELE-002` |
| `over_limit` | Announcement over 4096 code points → `400` `over_limit`, no outbound call | `REQ-TELE-002` |
| CSRF / session | Mismatched CSRF or missing production Keystatic cookie → `401`, no outbound call | `REQ-TELE-002` |
| Independence | Bluesky publish (or fake success) while Telegram unconfigured still yields Bluesky `published` and Telegram `copy` | `REQ-TELE-002` / `REQ-XPOST-003` |
| WhatsApp API | `POST /api/distribute/whatsapp/` → `200` copy with announcement `text`; never calls WhatsApp hosts | `REQ-WAHELP-001` |
| WhatsApp Share URL | Helper or UI builder yields `https://wa.me/?text=` + `encodeURIComponent(announcement)` | `REQ-WAHELP-001` |
| Secret source | `secretsFromLocals` reads both Telegram keys from `locals.runtime.env` with `process.env` fallback | `REQ-TELE-001` |

Primary Vitest file: `tests/blog/distribute.test.ts`
(extend) plus a focused announcement/share helper test in
that file or `tests/blog/community-announce.test.ts` if
extracted. Playwright
`automation/blog/preview.spec.ts` covers drawer chrome for
`REQ-WAHELP-001` (WhatsApp row, Copy, Share) and Telegram
row / CSRF chrome for `REQ-TELE-002`; no new browser
project is required.

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-TELE-001` | `tests/blog/distribute.test.ts` (and announcement helper test if extracted) | none |
| `REQ-TELE-002` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |
| `REQ-WAHELP-001` | `tests/blog/distribute.test.ts` (and share-URL helper test if extracted) | `automation/blog/preview.spec.ts` |

These IDs become active for the traceability checker when
this feature's status phase enters Implement (or later).
They are not active during this Gate 3 Spec pull request.

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4.
- Owner review and squash-merge of the pull request.
- Creating the Telegram bot, choosing the destination
  `chat_id`, and setting Cloudflare Pages secrets
  `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` on
  `abindran-blog` when direct Telegram publish should run
  in production.
- Pasting or sending WhatsApp Community announcements
  after copy or share.
- Production deploy via the release workflow only.

## Out of scope

- Changing Dev.to, Hashnode, Medium, X, LinkedIn, Bluesky,
  or Reddit distribute behavior, secrets, limits, modes, or
  OAuth contracts.
- Unofficial WhatsApp linked-device bridges or WhatsApp
  Cloud API / Business API Community posting.
- Telegram Bot API features beyond `sendMessage` for this
  announcement (media albums, inline keyboards, forum
  topics as required fields, webhook receivers).
- Auto-posting to Telegram or opening WhatsApp share
  without an explicit author trigger.
- Scheduling, queues, or D1-backed distribute history.
- Multi-bot or multi-chat Telegram routing UI.
- Replacing copy-only platforms (Medium, LinkedIn, Reddit)
  with API publish, or giving them `Share`.
- Application code in this Gate 3 Spec pull request.
- Editing Delivered `002-blog-v1` shipped Distribution
  prose, glossary companion-platform lists, or tech-stack
  platform lists outside Gate 12 Deliver of this feature.
- Gate 5 Plan or implementation in this pull request.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by the approved PRD and this Spec:

1. **Platform ids.** `telegram` then `whatsapp` append to
   `PLATFORMS`; unknown ids stay 404.
2. **Announcement shape.**
   `title\n\ncompanion\n\ncanonical` plus optional
   `\n\n#tag1 #tag2 ...`; tags from body slugs with a
   single `#` prefix; raw `companion`, not `companionCopy`.
3. **Telegram secrets.** Configured means both secrets are
   strings with `trim() !== ""`. Bot API requests use the
   trimmed values.
4. **Telegram limit.** 4096 Unicode code points on the
   final announcement.
5. **Telegram success URL.** Prefer
   `https://t.me/<username>/<message_id>`, else
   `https://t.me/c/<id>/<message_id>`, else the chat deep
   link rules above; always non-empty on `202`.
6. **Telegram body.** JSON string `chat_id`, plain `text`,
   no `parse_mode`.
7. **WhatsApp share host.** Product builds `wa.me` only;
   `api.whatsapp.com/send` is equivalent but not emitted.
8. **WhatsApp is copy/share only.** No secrets, no Meta
   Cloud API, no unofficial bridge.
9. **Auth and CSRF.** Identical to shipped distribute
   routes.
10. **Shipped 002 / glossary / tech-stack timing.** Gate 12
    Deliver updated platform tables and lists;
    `REQ-XPOST-001`–`003` IDs stayed.
11. **Button labels.** Telegram `Post`; WhatsApp `Copy` +
    `Share`.

`status` values and transitions: [workflow](../../_shared/workflow.md).
