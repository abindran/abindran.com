---
status: Delivered
supersedes: []
---

# PRD: Persistent X OAuth 1.0a for distribute

## Problem

Shipped Abindran Blog distribution authenticates the X
API path (`POST https://api.x.com/2/tweets` from
`apps/blog/src/lib/distribute.ts`) with a single OAuth 2.0
user bearer token in `X_ACCESS_TOKEN`. That token expires
after about two hours. There is no refresh flow, no stored
refresh token, and no D1-backed rotation. After expiry, a
configured production blog falls back to copy-ready text
instead of posting to X until the owner manually replaces
the secret. Single-author X credentials should stay valid
without periodic secret rotation. Cutover also means a
site that today has only the OAuth 2.0 `X_ACCESS_TOKEN`
secret becomes unconfigured for the X API path (copy-ready
only) until the owner sets all four OAuth 1.0a secrets.

## Users

- **The owner (author)**, who triggers companion posts to X
  from the Keystatic CMS distribute controls and expects a
  configured X path to keep working without re-pasting a
  short-lived bearer.
- **Operators**, who set Cloudflare Pages secrets for the
  blog and must not maintain a D1 token-rotation job for X.

## Goals

Upgrade the X distribute API path to persistent
**OAuth 1.0a User Context** so single-author X credentials
do not expire and need no D1 token rotation, while keeping
shipped preview, limit, auth, and copy-ready fallback
behavior for all seven platforms.

- Persistent X API auth via OAuth 1.0a User Context and
  Web Crypto HMAC-SHA1 signing: `REQ-XAUTH-001`.
- Incomplete or failed X configuration still yields
  copy-ready output without breaking other platforms:
  `REQ-XAUTH-002`.

## Non-goals

- Changing Dev.to, Hashnode, Medium, LinkedIn, Bluesky, or
  Reddit distribute behavior, secrets, limits, or modes.
- Adding OAuth 2.0 refresh tokens, PKCE, or a browser OAuth
  consent UI for X.
- Storing X tokens in Cloudflare D1, KV, or any runtime
  database.
- Auto-posting to X without an explicit author trigger.
- Changing the companion 280 code-point limit, `over_limit`
  responses, Keystatic session rules, or CSRF protection on
  `POST /api/distribute/<platform>/`.
- Changing CMS preview UI chrome or platform button labels.
- Merging or deploying this change.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD (Gate 2), the Gate 3 spec, and the
  Gate 5 plan, and squash-merging pull requests.
- Creating the X developer app credentials and setting the
  four Cloudflare Pages secrets
  (`X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`,
  `X_ACCESS_TOKEN_SECRET`) on `abindran-blog` when direct X
  publish should run in production.
- Removing or replacing any leftover OAuth 2.0-only
  `X_ACCESS_TOKEN` bearer after cutover.
- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).

## Changes

- `REQ-XAUTH-001` added. The X distribute API path
  authenticates `POST https://api.x.com/2/tweets` with
  OAuth 1.0a User Context using four secrets —
  `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN` (OAuth 1.0a
  access token), and `X_ACCESS_TOKEN_SECRET` — and signs
  each request with Web Crypto HMAC-SHA1 in the Cloudflare
  Pages / Workers runtime. There is no OAuth 2.0 bearer
  path, no refresh-token exchange, and no D1 (or other
  store) for X token rotation. Configured X means all four
  secrets are non-empty strings; the shipped
  `AAAAAAAAAAAAAAAAAAAAA` app-only bearer prefix rejection
  is removed because that check applied only to the OAuth
  2.0 bearer path.
- `REQ-XAUTH-002` added. IF any of the four X secrets is
  missing or empty, OR the signed X API call fails, THEN
  the X row returns the shipped copy-ready / fallback
  responses. Previews, the 280 code-point companion limit,
  `over_limit`, Keystatic session auth, and CSRF stay as
  shipped in `002-blog-v1` Distribution for all seven
  platforms.

At Gate 12 Deliver, shipped
`SDD/specs/002-blog-v1/spec.md` Distribution updates the X
auth prose from the OAuth 2.0 user bearer to this OAuth
1.0a contract. `REQ-XPOST-001` through `REQ-XPOST-003`
remain; only the X credential mechanism changes.
`REQ-XPOST-003` continues to require independent
per-platform success or copy-ready fallback.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-XAUTH-001

WHEN the owner explicitly triggers companion distribute to
X and all four X OAuth 1.0a secrets are present as
non-empty strings, the system shall call
`POST https://api.x.com/2/tweets` under **OAuth 1.0a User
Context** using `X_API_KEY`, `X_API_SECRET`,
`X_ACCESS_TOKEN`, and `X_ACCESS_TOKEN_SECRET`, with the
`Authorization` header produced by Web Crypto HMAC-SHA1
signing in the Cloudflare Pages / Workers runtime. The
system shall treat X as configured only when those four
values are all non-empty; it shall NOT apply the shipped
OAuth 2.0 app-only bearer prefix rejection
(`AAAAAAAAAAAAAAAAAAAAA`). The system shall NOT use an
OAuth 2.0 bearer for that call, shall NOT refresh or
rotate X tokens at request time, and shall NOT read or
write X credentials in D1 or any other runtime store. The
request body remains `{ "text": "<companion>" }`. On
remote accept, the success URL remains
`https://x.com/i/web/status/<data.id>`.

- Given Cloudflare Pages secrets
  `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, and
  `X_ACCESS_TOKEN_SECRET` are all set to non-empty strings,
  and a companion within the 280 code-point limit
- When the owner triggers `POST /api/distribute/x/` with a
  valid Keystatic session (production) or local CSRF pair
  and a passing `x-abindran-csrf` header
- Then the handler signs the X request with OAuth 1.0a
  (HMAC-SHA1 via Web Crypto), posts the companion text, and
  returns `202` with `mode` `api`, `status` `published`, and
  the status URL — without consulting D1 for X tokens

### REQ-XAUTH-002

IF any of `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, or
`X_ACCESS_TOKEN_SECRET` is missing or empty, THEN the
system shall treat X as unconfigured and return the shipped
copy-ready response (`200`, `mode` `copy`, `status`
`copy`) with no outbound X call. IF the signed X API call
fails after secrets were present, THEN the system shall
return the shipped fallback (`200`, `mode` `copy`,
`status` `fallback`) with copy-ready text and an `error`
that does not include secret values. WHILE companion text
exceeds 280 code points on a configured X path, the system
shall keep returning `400` `{ "error": "over_limit", ... }`
with no outbound call. Keystatic session and CSRF rules on
`POST /api/distribute/<platform>/`, and copy-ready previews
for Dev.to, Hashnode, Medium, X, LinkedIn, Bluesky, and
Reddit, shall remain as shipped.

- Given one or more of the four X secrets is unset or empty
- When the owner triggers X distribute with valid CSRF /
  session auth
- Then the response is `200` copy-ready for X, no request
  reaches `api.x.com`, and other platforms are unaffected

- Given all four X secrets are present and the X API
  returns an error
- When the owner triggers X distribute
- Then the response is `200` fallback copy-ready for X with
  a non-secret `error` string, and a separate Bluesky or
  Dev.to trigger in the same session still follows its own
  shipped path

- Given a configured X path and companion text over 280
  code points
- When the owner triggers X distribute
- Then the response is `400` `over_limit` with copy text and
  canonical URL, and no outbound X call is made

## Out of scope

- Replacing copy-only platforms (Medium, LinkedIn, Reddit)
  with API publish.
- Multi-author X accounts or per-user OAuth linking.
- Changing `PLATFORMS`, route shape
  `POST /api/distribute/<platform>/`, or body schema keys.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by this PRD:

1. **Secret names.** Keep `X_ACCESS_TOKEN` as the OAuth 1.0a
   access token name (X's usual naming). Add
   `X_API_KEY`, `X_API_SECRET`, and `X_ACCESS_TOKEN_SECRET`.
   Drop the OAuth 2.0 user-bearer-only meaning of
   `X_ACCESS_TOKEN`.
2. **Configured means all four.** Partial secret sets are
   unconfigured (copy path). Empty strings count as missing.
3. **Signing runtime.** Use Web Crypto (`SubtleCrypto`)
   HMAC-SHA1 only. No Node `crypto` and no npm OAuth helper
   that requires Node APIs unavailable on Workers.
4. **No token store.** No D1/KV/Durable Object for X tokens.
   Long-lived user-context secrets stay in Pages secrets.
5. **App-only bearer check.** Normative in
   `REQ-XAUTH-001`: drop the shipped
   `AAAAAAAAAAAAAAAAAAAAA` prefix rejection; four non-empty
   OAuth 1.0a secrets are the only configured gate.
6. **Shipped 002 update timing.** Distribution X auth prose
   in `002-blog-v1` updates at Gate 12 Deliver of this
   feature, not in this Gate 1 PRD PR.
