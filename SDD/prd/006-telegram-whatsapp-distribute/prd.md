---
status: Delivered
supersedes: []
---

# PRD: Telegram distribute and WhatsApp Community helper

## Problem

Shipped Abindran Blog distribution
(`apps/blog/src/lib/distribute.ts`,
`POST /api/distribute/<platform>/`, Keystatic CMS preview
drawer) covers seven platforms: Dev.to, Hashnode, Medium,
X, LinkedIn, Bluesky, and Reddit. Direct API publish exists
for Dev.to, Hashnode, Bluesky, and X when secrets are set;
Medium, LinkedIn, and Reddit stay copy-only. There is no
Telegram target, so a channel or group announcement still
needs a manual paste outside the CMS. There is also no
WhatsApp Community helper: Meta's WhatsApp Cloud API does
not support Communities, and unofficial linked-device
bridges carry ban risk the owner rejects. The owner still
needs a ready-to-share Community announcement (title,
summary/hook, canonical URL, optional tags) with one-click
copy and a `wa.me` / `api.whatsapp.com/send` share action
inside the existing distribute UI.

## Users

- **The owner (author)**, who triggers companion and
  cross-post actions from the Keystatic CMS distribute
  controls and wants Telegram posts and WhatsApp Community
  announcements without leaving that workflow.
- **Operators**, who set Cloudflare Pages secrets for
  Telegram when direct Bot API publish should run in
  production.

## Goals

Add Telegram as a first-class API distribute target and a
WhatsApp Community copy/share helper that fits the shipped
preview drawer and `POST /api/distribute/<platform>/`
contract, running on Cloudflare Pages Functions, without
unofficial WhatsApp bridges.

- Telegram Bot API companion publish with
  `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`:
  `REQ-TELE-001`.
- Incomplete or failed Telegram configuration still yields
  copy-ready output without breaking other platforms:
  `REQ-TELE-002`.
- WhatsApp Community announcement format with one-click
  copy and `wa.me` / `api.whatsapp.com/send` share in the
  distribute UI: `REQ-WAHELP-001`.

## Non-goals

- Changing Dev.to, Hashnode, Medium, X, LinkedIn, Bluesky,
  or Reddit distribute behavior, secrets, limits, modes, or
  OAuth contracts (including `005-x-persistent-auth`).
- Unofficial WhatsApp linked-device bridges, Baileys,
  whatsapp-web.js, Multi-Device reverse clients, or any
  path that risks account bans.
- WhatsApp Cloud API / Business API Community posting
  (unsupported by Meta for Communities).
- Auto-posting to Telegram or opening WhatsApp share
  without an explicit author trigger.
- Changing Keystatic session rules, CSRF protection on
  `POST /api/distribute/<platform>/`, body schema keys
  (`collection`, `slug`, `title`, `markdown`, `tags`,
  `companion`), or the server-rebuilt `canonical_url`
  rules.
- Inventing visual tokens or redesigning CMS chrome beyond
  adding Telegram and WhatsApp rows that reuse shipped
  preview-row layout, plus a WhatsApp-only `Share` action
  beside `Copy` (Medium, LinkedIn, and Reddit stay
  Copy-only; they do not gain Share).
- Merging or deploying this change.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD (Gate 2), the Gate 3 spec, and the
  Gate 5 plan, and squash-merging pull requests.
- Creating the Telegram bot, choosing the destination
  `chat_id` (channel, group, or user), and setting
  Cloudflare Pages secrets `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` on `abindran-blog` when direct
  Telegram publish should run in production.
- Pasting or sending WhatsApp Community announcements
  after copy or share (Communities have no official write
  API in this product).
- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).

## Changes

- `REQ-TELE-001` added. Telegram becomes a first-class
  distribute platform id `telegram` on
  `POST /api/distribute/telegram/` and in the CMS preview
  drawer. WHEN secrets `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` are both non-empty strings and the
  owner explicitly triggers Telegram, the Cloudflare Pages
  Function shall call the official Telegram Bot API
  `sendMessage` for that chat with the companion-style
  announcement text (title, blank line, companion/hook,
  blank line, canonical URL, and optional tags line when
  tags are present). Success returns the shipped API
  published shape (`202`, `mode` `api`, `status`
  `published`) with a Telegram message or chat URL.
- `REQ-TELE-002` added. IF either Telegram secret is
  missing or empty, OR the Bot API call fails, THEN the
  Telegram row returns the shipped copy-ready / fallback
  responses. WHILE the announcement exceeds Telegram's
  4096 code-point limit on a configured path, the system
  shall return `400` `{ "error": "over_limit", ... }` with
  no outbound call. Keystatic session, CSRF, and
  independent per-platform results for the existing seven
  platforms stay as shipped.
- `REQ-WAHELP-001` added. WhatsApp becomes a copy/share
  distribute platform id `whatsapp` in the CMS preview
  drawer (and on `POST /api/distribute/whatsapp/` as
  copy-only). The system shall generate a ready-to-share
  Community announcement (title, summary/hook from
  companion, canonical URL, optional tags) with one-click
  copy and a share action that opens
  `https://wa.me/?text=<urlencoded>` or
  `https://api.whatsapp.com/send?text=<urlencoded>` with
  that text. There is no WhatsApp secret, no Cloud API
  call, no linked-device bridge, and no API `over_limit`
  hard-fail (copy/share stays available like other
  copy-only platforms).

At Gate 12 Deliver, shipped
`SDD/specs/002-blog-v1/spec.md` Distribution tables and
preview-drawer platform counts, plus the glossary and
`SDD/project/tech-stack.md` companion-platform lists that
still say seven platforms, update to include `telegram`
and `whatsapp`. `REQ-XPOST-001` through `REQ-XPOST-003` ID
strings remain; their normative platform lists and counts
revise at that Deliver without recycling those IDs.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-TELE-001

WHEN the owner explicitly triggers companion distribute to
Telegram and both `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_CHAT_ID` are present as non-empty strings, the
system shall call the official Telegram Bot API
`POST https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage`
from the Cloudflare Pages / Workers runtime with JSON body
fields `chat_id` set to `TELEGRAM_CHAT_ID` and `text` set
to the companion-style announcement: title, a blank line,
companion (summary/hook), a blank line, the rebuilt
`https://blog.abindran.com` canonical URL, and when tags
are non-empty a further blank line then space-separated
`#tag` tokens derived from the entry tags. The system shall
treat Telegram as configured only when both secrets are
non-empty. The system shall NOT use unofficial Telegram
clients. On remote accept, the response shall be `202` with
`mode` `api`, `status` `published`, and a `url` pointing at
the sent message when the Bot API returns enough data to
build one; otherwise `url` shall be the chat deep link the
spec locks. Button label in the preview drawer is `Post`.
Platform id is `telegram`.

- Given Cloudflare Pages secrets `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` are both set to non-empty strings, and
  an announcement within 4096 code points
- When the owner triggers `POST /api/distribute/telegram/`
  with a valid Keystatic session (production) or local CSRF
  pair and a passing `x-abindran-csrf` header
- Then the handler posts `sendMessage` via the official Bot
  API and returns `202` with `mode` `api`, `status`
  `published`, and a non-empty `url` for the message or
  chat

### REQ-TELE-002

IF `TELEGRAM_BOT_TOKEN` or `TELEGRAM_CHAT_ID` is missing or
empty, THEN the system shall treat Telegram as unconfigured
and return the shipped copy-ready response (`200`, `mode`
`copy`, `status` `copy`) with the announcement text and
canonical URL and no outbound Telegram call. IF the Bot API
call fails after secrets were present, THEN the system shall
return the shipped fallback (`200`, `mode` `copy`, `status`
`fallback`) with copy-ready text and an `error` that does
not include secret values. WHILE announcement text exceeds
4096 code points on a configured Telegram path, the system
shall keep returning `400` `{ "error": "over_limit", ... }`
with no outbound call. Keystatic session and CSRF rules on
`POST /api/distribute/<platform>/`, and independent success
or copy-ready results for Dev.to, Hashnode, Medium, X,
LinkedIn, Bluesky, Reddit, and WhatsApp, shall remain as
shipped or as added by this PRD.

- Given one or both Telegram secrets are unset or empty
- When the owner triggers Telegram distribute with valid
  CSRF / session auth
- Then the response is `200` copy-ready for Telegram, no
  request reaches `api.telegram.org`, and other platforms
  are unaffected

- Given both Telegram secrets are present and the Bot API
  returns an error
- When the owner triggers Telegram distribute
- Then the response is `200` fallback copy-ready for
  Telegram with a non-secret `error` string, and a separate
  Bluesky or Dev.to trigger in the same session still
  follows its own shipped path

- Given a configured Telegram path and announcement text
  over 4096 code points
- When the owner triggers Telegram distribute
- Then the response is `400` `over_limit` with copy text and
  canonical URL, and no outbound Telegram call is made

### REQ-WAHELP-001

WHEN the owner expands the CMS Previews distribute drawer
for a post, note, or chapter, the system shall show a
WhatsApp Community row (platform id `whatsapp`, copy-only)
with a ready-to-share announcement formatted as title, a
blank line, companion summary/hook, a blank line, the
rebuilt canonical URL, and when tags are non-empty a
further blank line then space-separated `#tag` tokens. The
preview row shall show the announcement length against the
same counting rules used for other companion rows (Unicode
code points). WHEN the owner activates Copy, the system
shall place that exact text on the clipboard (or return it
via the shipped copy-ready `200` `mode` `copy` `status`
`copy` response for `POST /api/distribute/whatsapp/`). WHEN
the owner activates Share, the system shall open
`https://wa.me/?text=<urlencoded announcement>` or the
equivalent `https://api.whatsapp.com/send?text=<urlencoded announcement>`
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
- Then the client opens a `wa.me` or
  `api.whatsapp.com/send` URL whose `text` query parameter
  is the URL-encoded announcement, with no Cloud API or
  linked-device bridge involved

## Out of scope

- Replacing copy-only platforms (Medium, LinkedIn, Reddit)
  with API publish.
- Telegram Bot API features beyond `sendMessage` for this
  announcement (media albums, inline keyboards, forums
  topics as required fields, webhook receivers).
- Scheduling, queues, or D1-backed distribute history.
- Multi-bot or multi-chat Telegram routing UI.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by this PRD:

1. **Platform ids.** `telegram` and `whatsapp` extend
   `PLATFORMS` and `<platform>` routing; unknown ids stay
   404.
2. **Telegram mode.** Companion-style announcement (not
   full-article markdown cross-post). Same announcement
   shape as WhatsApp for author consistency.
3. **Announcement shape.** `title\n\ncompanion\n\ncanonical`
   plus optional `\n\n#tag1 #tag2 ...` when tags exist.
   Tags are slug tokens prefixed with `#`, space-separated.
4. **Telegram secrets.** Configured means both
   `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are
   non-empty (empty strings count as missing). Partial sets
   are copy-only.
5. **Telegram limit.** 4096 Unicode code points for the
   final announcement text, matching the Bot API message
   cap for this product's counting rules.
6. **Telegram success URL.** Spec locks the exact URL
   construction from `sendMessage` result fields; PRD
   requires a non-empty message or chat `url` on `202`.
7. **WhatsApp share host.** Either `wa.me` or
   `api.whatsapp.com/send` satisfies Share; Spec picks one
   canonical host and may accept the other as equivalent.
8. **WhatsApp is copy/share only.** No secrets, no Meta
   Cloud API, no unofficial bridge — ever under this PRD.
9. **Auth and CSRF.** Identical to shipped distribute
   routes; Telegram and WhatsApp do not weaken them.
10. **Shipped 002 / glossary / tech-stack timing.**
    Distribution tables, preview counts, glossary, and
    tech-stack companion-platform lists that still say
    seven platforms update at Gate 12 Deliver of this
    feature, not in this Gate 1–2 PRD PR. `REQ-XPOST-001`
    through `REQ-XPOST-003` IDs stay; their platform lists
    revise then.
11. **Button labels.** Telegram `Post`; WhatsApp `Copy`
    plus a WhatsApp-only `Share` action (Medium, LinkedIn,
    and Reddit stay single `Copy`).
