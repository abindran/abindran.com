---
status: Approved
---

# Spec: Persistent X OAuth 1.0a for distribute

This file holds the Gate 3 contract for
`005-x-persistent-auth`. Follow
[workflow](../../_shared/workflow.md). Until Deliver, this
draft lives under `SDD/prd/` so `REQ-XAUTH-001` and
`REQ-XAUTH-002` are not active for traceability. Gate 12
moves it to `SDD/specs/005-x-persistent-auth/`. Until
Implement, code may still use the shipped OAuth 2.0 bearer
path in `apps/blog/src/lib/distribute.ts`;
[AI root](../../AI_ROOT.md) treats code as current
behavior. Proposed X auth below is the approved direction
from the PRD `Changes` section.

Shipped [002 Distribution](../../specs/002-blog-v1/spec.md#distribution)
stays on the OAuth 2.0 user-bearer prose until Deliver.
This Spec names the exact replacements; Implement lands
the code; Deliver rewrites the 002 X auth paragraph so
SDD matches the shipped contract. `REQ-XPOST-001` through
`REQ-XPOST-003` remain; only the X credential mechanism
changes.

## Source PRD

[PRD 005 Persistent X OAuth 1.0a](prd.md),
`status: Approved`. The owner's Gate 2 words were
`Approved`. See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). The
distribute route, body schema, CSRF, session, limits,
response table, and per-platform independence come from
[002 Distribution](../../specs/002-blog-v1/spec.md#distribution)
and `REQ-XPOST-001`–`003`. This Spec does not restate those
contracts except where X auth changes them.

## X OAuth 1.0a contract

### Secrets and configured gate

`DistributeSecrets` and `secretsFromLocals` SHALL expose
these four X keys (in addition to the unchanged Dev.to,
Hashnode, and Bluesky keys):

| Env / secret name | Role |
| --- | --- |
| `X_API_KEY` | OAuth 1.0a consumer key (`oauth_consumer_key`) |
| `X_API_SECRET` | OAuth 1.0a consumer secret (signing-key left half) |
| `X_ACCESS_TOKEN` | OAuth 1.0a access token (`oauth_token`) |
| `X_ACCESS_TOKEN_SECRET` | OAuth 1.0a access token secret (signing-key right half) |

**Configured gate (normative, testable).** X is configured
if and only if all four of the following hold after secret
resolution from `locals.runtime.env` with `process.env`
fallback (same preference order as shipped
`secretsFromLocals`):

1. The resolved value for `X_API_KEY` is a `string`.
2. The resolved value for `X_API_SECRET` is a `string`.
3. The resolved value for `X_ACCESS_TOKEN` is a `string`.
4. The resolved value for `X_ACCESS_TOKEN_SECRET` is a
   `string`.

AND for each of those four strings `s`,
`s.trim() !== ""`.

- `trim` is ECMAScript `String.prototype.trim` (Unicode
  whitespace on both ends).
- A missing key, a non-string value, `""`, or a
  whitespace-only string (for example `"   "`) means X is
  **unconfigured**.
- When configured, every signing and header use of a secret
  MUST use the trimmed string `s.trim()`, not the raw
  pre-trim value.
- Partial sets (any one of the four failing the gate) are
  unconfigured. There is no partial-API path.
- The shipped OAuth 2.0 app-only bearer prefix rejection
  (`token.startsWith("AAAAAAAAAAAAAAAAAAAAA")`) MUST NOT
  appear in the configured gate or anywhere on the X path.
  Four trimmed non-empty OAuth 1.0a secrets are the only
  configured gate.

Unconfigured X takes the shipped copy path: HTTP `200`,
`{ "mode": "copy", "status": "copy", "text", "canonical_url" }`,
with no outbound call to `api.x.com`.

### Request

WHEN X is configured and the companion (after the shipped
canonical-URL append rule) is at most 280 Unicode code
points, the handler SHALL:

1. Build companion text exactly as shipped
   (`companionCopy` / Distribution companion rules).
2. `POST` to the exact URL `https://api.x.com/2/tweets`.
3. Set header `content-type` to `application/json`.
4. Set the body to the JSON object
   `{"text":"<companion>"}` (UTF-8 JSON serialization of
   that object; no form encoding).
5. Set header `Authorization` to the OAuth 1.0a User
   Context header defined below.
6. On remote accept (`response.ok`) with
   `data.id` a non-empty string, return HTTP `202`
   `{ "mode": "api", "status": "published", "url": "https://x.com/i/web/status/<data.id>" }`.

The handler SHALL NOT send `Authorization: Bearer ...`.
The handler SHALL NOT call an OAuth 2.0 token endpoint,
refresh endpoint, or PKCE/consent flow. The handler SHALL
NOT read or write X credentials in D1, KV, Durable Objects,
or any other runtime store.

### OAuth 1.0a User Context signing (RFC 5849)

Signing MUST use Web Crypto `SubtleCrypto` only
(`crypto.subtle`). MUST NOT use Node `crypto` or an npm
OAuth helper that requires Node APIs unavailable on
Cloudflare Pages / Workers.

#### Protocol parameters

Collect these `oauth_*` parameters (string values are the
trimmed secrets / generated values):

| Parameter | Value |
| --- | --- |
| `oauth_consumer_key` | trimmed `X_API_KEY` |
| `oauth_nonce` | unique request nonce (see below) |
| `oauth_signature_method` | exact string `HMAC-SHA1` |
| `oauth_timestamp` | Unix epoch seconds as a decimal string |
| `oauth_token` | trimmed `X_ACCESS_TOKEN` |
| `oauth_version` | exact string `1.0` |

`oauth_signature` is computed after the base string and is
not included in the parameter set used to build that base
string.

#### Percent-encoding

Every value that enters the signature base string or the
`Authorization` header parameter list MUST be encoded with
RFC 5849 §3.6 percent-encoding:

- Encode the UTF-8 bytes of the string.
- Unreserved characters
  `A-Z` `a-z` `0-9` `-` `.` `_` `~` stay unescaped.
- Every other byte becomes `%` plus two uppercase hex
  digits.

This is stricter than `encodeURIComponent` for some
characters (for example `*` must be `%2A`, and spaces are
`%20` not `+`). The implementation MUST match RFC 5849
§3.6, not application/x-www-form-urlencoded.

#### Signature base string

Because the HTTP body is JSON (`application/json`) and
not `application/x-www-form-urlencoded`, **entity-body
parameters are not protocol parameters**. The signature
base string SHALL include only the six `oauth_*`
parameters above (plus none from the JSON body, none from
query — the request URL has an empty query).

Construct the base string as three RFC 5849-encoded parts
joined by `&`:

1. HTTP method: exact uppercase `POST`
2. Base string URI: RFC 5849-encode the exact string
   `https://api.x.com/2/tweets` (scheme and host lowercase;
   no default-port suffix; no query; no fragment)
3. Normalized parameters: sort the six `oauth_*` pairs by
   encoded name then encoded value (ascending byte order),
   join each pair as `encodedName=encodedValue`, join pairs
   with `&`, then RFC 5849-encode that entire parameter
   string as the third part

Example shape (values illustrative):

```text
POST&https%3A%2F%2Fapi.x.com%2F2%2Ftweets&oauth_consumer_key%3D...%26oauth_nonce%3D...%26oauth_signature_method%3DHMAC-SHA1%26oauth_timestamp%3D...%26oauth_token%3D...%26oauth_version%3D1.0
```

#### Signing key and HMAC-SHA1

Signing key string (two RFC 5849-encoded secrets joined by
`&`, consumer secret left, token secret right):

```text
${rfc5849Encode(trimmed X_API_SECRET)}&${rfc5849Encode(trimmed X_ACCESS_TOKEN_SECRET)}
```

Compute `oauth_signature` as the Base64 encoding (standard
alphabet, no wrapping) of the raw HMAC-SHA1 digest of the
signature base string under that signing key, using
`crypto.subtle.importKey` + `crypto.subtle.sign` with
algorithm `HMAC` / hash `SHA-1`. The key material and the
base string MUST be encoded as UTF-8 bytes before import /
sign.

#### Authorization header

Header name: `Authorization`.

Header value shape:

```text
OAuth oauth_consumer_key="<v>", oauth_nonce="<v>", oauth_signature="<v>", oauth_signature_method="HMAC-SHA1", oauth_timestamp="<v>", oauth_token="<v>", oauth_version="1.0"
```

- Prefixed with `OAuth` and a single space.
- Parameters appear in lexicographic order of parameter
  name (as above).
- Each value is RFC 5849-encoded, then wrapped in double
  quotes.
- Pairs are separated by `,` (comma + single space).
- No `realm` parameter.

#### Nonce and timestamp

- `oauth_timestamp`: floor of Unix time in seconds at
  request time, rendered as a decimal string with no
  leading zeros (except the value `0` itself, which does
  not occur in production). Tests MAY inject a fixed clock
  / fixed timestamp.
- `oauth_nonce`: a request-unique string of at least 16
  characters from the alphabet `A-Z` `a-z` `0-9` only
  (not the full RFC 5849 unreserved set). Production
  SHOULD draw from `crypto.getRandomValues`. Tests MUST
  inject a fixed nonce so the signature is deterministic.

### Errors, limits, auth, and redaction

These behaviors stay exactly as shipped in 002
Distribution and `REQ-XPOST-003`; this Spec only restates
them where the X auth change must not break them.

| Case | HTTP | Body | Outbound X |
| --- | --- | --- | --- |
| X unconfigured (configured gate fails) | `200` | `{ "mode": "copy", "status": "copy", "text", "canonical_url" }` | none |
| X configured, remote call throws or `!ok` / missing `data.id` | `200` | `{ "mode": "copy", "status": "fallback", "text", "canonical_url", "error" }` | attempted |
| X configured, companion over 280 code points | `400` | `{ "error": "over_limit", "text", "canonical_url" }` | none |
| CSRF / session failure | `401` | `{ "error": "unauthorized" }` | none |
| X configured, remote accept | `202` | `{ "mode": "api", "status": "published", "url" }` | yes |

- `text` and `canonical_url` on copy / fallback /
  `over_limit` follow the shipped companion + rebuild
  rules.
- `error` on fallback is a short non-secret string (for
  example `x 401` or `x missing id`). It MUST NOT contain
  any of the four secret values, the signing key, the raw
  HMAC digest, or the `Authorization` header value.
- Keystatic session cookie rules (production) and
  `x-abindran-csrf` === `abindran_csrf` (including local
  `127.0.0.1` / `localhost` without GitHub session) stay
  as shipped for every platform including X.
- Dev.to, Hashnode, Medium, LinkedIn, Bluesky, and Reddit
  secrets, limits, modes, and responses are unchanged.
- One platform's result does not change another's row
  (`REQ-XPOST-003`).

### SDD alignment (at Deliver)

At Deliver, replace the X paragraph in
[002 Distribution](../../specs/002-blog-v1/spec.md#distribution)
that currently describes an OAuth 2.0 user bearer and
`Authorization: Bearer <X_ACCESS_TOKEN>` with this Spec's
four-secret OAuth 1.0a User Context contract (configured
gate, signing, request, success URL). Update the
Owner-only bullet that says
`X_ACCESS_TOKEN` is a user token, not an app-only bearer
so it names all four OAuth 1.0a secrets and drops the
app-only prefix wording. Do not apply those 002 edits
before Implement ships the code.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-XAUTH-001

WHEN the owner explicitly triggers companion distribute to
X and all four X OAuth 1.0a secrets pass the configured
gate in [Secrets and configured gate](#secrets-and-configured-gate),
the system shall call `POST https://api.x.com/2/tweets`
under OAuth 1.0a User Context per
[OAuth 1.0a User Context signing (RFC 5849)](#oauth-10a-user-context-signing-rfc-5849)
and [Request](#request), using trimmed
`X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, and
`X_ACCESS_TOKEN_SECRET`, with the `Authorization` header
produced by Web Crypto HMAC-SHA1 in the Cloudflare Pages /
Workers runtime. The system shall treat X as configured
only under that four-secret trimmed gate; it shall NOT
apply the shipped OAuth 2.0 app-only bearer prefix
rejection (`AAAAAAAAAAAAAAAAAAAAA`). The system shall NOT
use an OAuth 2.0 bearer for that call, shall NOT refresh
or rotate X tokens at request time, and shall NOT read or
write X credentials in D1 or any other runtime store. The
request body remains `{"text":"<companion>"}`. On remote
accept, the success URL remains
`https://x.com/i/web/status/<data.id>`.

- Given Cloudflare Pages secrets `X_API_KEY`,
  `X_API_SECRET`, `X_ACCESS_TOKEN`, and
  `X_ACCESS_TOKEN_SECRET` are all set to non-empty strings
  after trim, and a companion within the 280 code-point
  limit
- When the owner triggers `POST /api/distribute/x/` with a
  valid Keystatic session (production) or local CSRF pair
  and a passing `x-abindran-csrf` header
- Then the handler signs the X request with OAuth 1.0a
  (HMAC-SHA1 via Web Crypto), posts the companion text as
  JSON, sends no `Authorization: Bearer` header, and
  returns `202` with `mode` `api`, `status` `published`,
  and the status URL — without consulting D1 for X tokens

- Given the known-vector fixture in
  [Unit test verification plan](#unit-test-verification-plan)
  (fixed secrets, nonce, timestamp) and a test double that
  captures the outbound request
- When the handler posts to X with companion
  `Hello from Abindran Blog.`
- Then the outbound URL is exactly
  `https://api.x.com/2/tweets`, the method is `POST`,
  `content-type` is `application/json`, the body parses to
  `{ "text": "Hello from Abindran Blog." }`, and the
  `Authorization` header equals the known-vector header
  whose `oauth_signature` is exactly
  `j2Lbtv7Zrl5OHm0QCLUqFREqouI=`

### REQ-XAUTH-002

IF any of `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, or
`X_ACCESS_TOKEN_SECRET` fails the configured gate (missing,
non-string, empty, or whitespace-only after trim), THEN
the system shall treat X as unconfigured and return the
shipped copy-ready response (`200`, `mode` `copy`,
`status` `copy`) with no outbound X call. IF the signed X
API call fails after secrets were present, THEN the system
shall return the shipped fallback (`200`, `mode` `copy`,
`status` `fallback`) with copy-ready text and an `error`
that does not include secret values, the signing key, or
the `Authorization` header. WHILE companion text exceeds
280 code points on a configured X path, the system shall
keep returning `400`
`{ "error": "over_limit", "text", "canonical_url" }` with
no outbound call. Keystatic session and CSRF rules on
`POST /api/distribute/<platform>/`, and copy-ready
previews for Dev.to, Hashnode, Medium, X, LinkedIn,
Bluesky, and Reddit, shall remain as shipped.

- Given one or more of the four X secrets is unset, empty,
  or whitespace-only after trim
- When the owner triggers X distribute with valid CSRF /
  session auth
- Then the response is `200` copy-ready for X, no request
  reaches `api.x.com`, and other platforms are unaffected

- Given all four X secrets pass the configured gate and the
  X API returns an error (or a success body without
  `data.id`)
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

- Given a production request without a Keystatic session
  cookie, or with mismatched CSRF
- When the owner triggers X distribute
- Then the response is `401` `{ "error": "unauthorized" }`
  and no outbound X call is made

## Unit test verification plan

Tests ship with Implement (Gate 8–9), not in this Gate 3
Spec PR. Follow
[traceability](../../_shared/traceability.md). Planned
coverage:

| Case | Assertion focus | REQ |
| --- | --- | --- |
| RFC 5849 known-vector signature | Fixed secrets, nonce, timestamp, and companion produce an exact Base64 `oauth_signature` and full `Authorization` header; percent-encoding of reserved characters matches §3.6 | `REQ-XAUTH-001` |
| Outbound shape | Captured `fetch` sees `POST https://api.x.com/2/tweets`, JSON body `{ text }`, no Bearer header | `REQ-XAUTH-001` |
| Success URL | Fake `data.id` → `202` published URL `https://x.com/i/web/status/<id>` | `REQ-XAUTH-001` |
| Configured gate | Each of the four secrets missing / `""` / whitespace-only → `200` copy, zero `api.x.com` calls; all four present → API path attempted | `REQ-XAUTH-002` |
| Prefix check removed | A trimmed `X_ACCESS_TOKEN` that starts with `AAAAAAAAAAAAAAAAAAAAA` still takes the API path when all four secrets pass the gate (no prefix rejection) | `REQ-XAUTH-001` |
| Fallback redaction | Fake X `401` / missing id → `200` fallback; `error` excludes secret substrings and `OAuth ` header material | `REQ-XAUTH-002` |
| `over_limit` | Companion over 280 code points → `400` `over_limit`, no outbound call | `REQ-XAUTH-002` |
| CSRF / session | Mismatched CSRF or missing production Keystatic cookie → `401`, no outbound call | `REQ-XAUTH-002` |
| Independence | Bluesky publish (or fake success) while X unconfigured still yields Bluesky `published` and X `copy` | `REQ-XAUTH-002` / `REQ-XPOST-003` |
| Secret source | `secretsFromLocals` reads all four X keys from `locals.runtime.env` with `process.env` fallback | `REQ-XAUTH-001` |

Known-vector fixture (normative for Implement Vitest).
Prefer testing a pure signing helper so the vector does
not depend on `fetch`. Inputs and expected outputs:

| Input | Exact value |
| --- | --- |
| `X_API_KEY` | `test_consumer_key` |
| `X_API_SECRET` | `test_consumer_secret` |
| `X_ACCESS_TOKEN` | `test_access_token` |
| `X_ACCESS_TOKEN_SECRET` | `test_access_token_secret` |
| `oauth_nonce` | `abcdefghijklmnopqrstuvwxyz` |
| `oauth_timestamp` | `1700000000` |
| Companion / `text` | `Hello from Abindran Blog.` |

| Output | Exact value |
| --- | --- |
| Signature base string | `POST&https%3A%2F%2Fapi.x.com%2F2%2Ftweets&oauth_consumer_key%3Dtest_consumer_key%26oauth_nonce%3Dabcdefghijklmnopqrstuvwxyz%26oauth_signature_method%3DHMAC-SHA1%26oauth_timestamp%3D1700000000%26oauth_token%3Dtest_access_token%26oauth_version%3D1.0` |
| Signing key string | `test_consumer_secret&test_access_token_secret` |
| `oauth_signature` (Base64) | `j2Lbtv7Zrl5OHm0QCLUqFREqouI=` |
| `Authorization` header | `OAuth oauth_consumer_key="test_consumer_key", oauth_nonce="abcdefghijklmnopqrstuvwxyz", oauth_signature="j2Lbtv7Zrl5OHm0QCLUqFREqouI%3D", oauth_signature_method="HMAC-SHA1", oauth_timestamp="1700000000", oauth_token="test_access_token", oauth_version="1.0"` |

Also assert RFC 5849 §3.6 samples: encode `a*b` → `a%2Ab`;
encode `a b` → `a%20b` (not `a+b`).

Primary Vitest file:
`tests/blog/distribute.test.ts` (extend) and, if the
signer is extracted, a focused helper test in the same
file or `tests/blog/x-oauth.test.ts`. Signing and
configured-gate vectors are Vitest-only. Playwright
`automation/blog/preview.spec.ts` covers shipped preview /
CSRF chrome for `REQ-XAUTH-002` only; no new browser
project is required for signing vectors.

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-XAUTH-001` | `tests/blog/distribute.test.ts` (and signer helper test if extracted) | none |
| `REQ-XAUTH-002` | `tests/blog/distribute.test.ts` | `automation/blog/preview.spec.ts` |

Until Current phase is Implement or later, these IDs are
not active for the traceability checker.

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4.
- Owner review and squash-merge of the pull request.
- Creating the X developer app credentials and setting the
  four Cloudflare Pages secrets on `abindran-blog` when
  direct X publish should run in production.
- Removing or replacing any leftover OAuth 2.0-only
  `X_ACCESS_TOKEN` bearer after cutover.
- Production deploy via the release workflow only.

## Out of scope

- Changing Dev.to, Hashnode, Medium, LinkedIn, Bluesky, or
  Reddit distribute behavior, secrets, limits, or modes.
- OAuth 2.0 refresh tokens, PKCE, or a browser OAuth
  consent UI for X.
- Storing X tokens in D1, KV, or any runtime database.
- Auto-posting to X without an explicit author trigger.
- Changing the companion 280 code-point limit semantics,
  CMS preview UI chrome, or platform button labels.
- Replacing copy-only platforms with API publish.
- Multi-author X accounts or per-user OAuth linking.
- Changing `PLATFORMS`, route shape
  `POST /api/distribute/<platform>/`, or body schema keys.
- Application code in this Gate 3 Spec pull request.
- Editing Delivered `002-blog-v1` shipped Distribution
  prose before Deliver of this feature.
- Gate 5 Plan or implementation in this pull request.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by the approved PRD and this Spec:

1. **Secret names.** `X_ACCESS_TOKEN` is the OAuth 1.0a
   access token. Add `X_API_KEY`, `X_API_SECRET`, and
   `X_ACCESS_TOKEN_SECRET`. Drop the OAuth 2.0
   user-bearer-only meaning of `X_ACCESS_TOKEN`.
2. **Configured means all four after trim.** Missing,
   non-string, `""`, and whitespace-only fail the gate.
   Signing uses trimmed values.
3. **Signing runtime.** Web Crypto `SubtleCrypto`
   HMAC-SHA1 only.
4. **No token store.** Long-lived user-context secrets stay
   in Pages secrets.
5. **App-only bearer check.** Removed; four trimmed
   non-empty OAuth 1.0a secrets are the only configured
   gate.
6. **JSON body excluded from signature base string.** Only
   `oauth_*` protocol parameters participate, because the
   body is not form-encoded.
7. **Shipped 002 update timing.** Distribution X auth prose
   updates at Gate 12 Deliver, not in this Spec PR.

`status` values and transitions: [workflow](../../_shared/workflow.md).
