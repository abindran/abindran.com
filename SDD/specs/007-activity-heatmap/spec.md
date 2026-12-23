---
status: Delivered
---

# Spec: Activity heatmap (LeetCode, Blog, HTB)

This file is shipped behavior in `SDD/specs/`. The owner
approved it at Gate 4 on 2026-12-21. Gate 12 Deliver moved
it here from `SDD/prd/007-activity-heatmap/` after the
activity heatmap implementation (same path rule as
`006-telegram-whatsapp-distribute`). Follow
[workflow](../../_shared/workflow.md). Owner-supplied
heatmap color leaves in `SDD/design/tokens/tokens.json` and
`SDD/design/DESIGN.md` land with this Spec so Implement can
consume them without inventing values.

## Source PRD

[PRD 007 Activity heatmap](../../prd/007-activity-heatmap/prd.md),
`status: Delivered`. The
owner's Gate 2 words were: Explicitly approved Gate 2 with
ALL 8 recommended defaults from the PRD, and approved
proceeding through Spec and Plan (we will pause after Plan
for owner review + LeetCode username / optional HTB config
before Gate 7 Feature). See [status](status.md).

Tools come from [tech stack](../../project/tech-stack.md).
Principles come from
[constitution](../../project/constitution.md). Design values
come from [design source](../../design/README.md). Domain
terms come from [glossary](../../project/glossary.md). Main
homepage composition comes from
[003 Main site](../003-main-site/spec.md). Blog
content shape comes from
[002 Blog v1](../002-blog-v1/spec.md). This Spec
does not restate those files except where Activity extends
them.

## Decisions

The Gate 2 approval accepted all eight PRD recommended
defaults. This Spec hardens them.

1. **Primary surface.** Visitor UI ships only on
   `abindran.com` (`apps/main`). No heatmap on
   `blog.abindran.com` reader chrome in this feature.
2. **Homepage order.** Activity sits after Latest posts and
   before Connect. At Gate 12 Deliver, shipped
   `REQ-MAIN-001` four-section prose was revised to five
   sections in that order without recycling the ID.
3. **Ingestion path.** A scheduled / CI snapshot producer
   writes committed snapshot JSON. The static `apps/main`
   Astro build embeds that snapshot plus first-party Blog
   days. The Astro build MUST NOT call LeetCode or Hack The
   Box. The browser MUST NOT call those hosts.
4. **`LEETCODE_USERNAME` storage.** Committed non-secret
   site config at
   `apps/main/src/data/activity-config.json`. Public
   username only. Not a Cloudflare secret. Not a
   `@abindran/profile` field.
5. **Heatmap tokens.** Owner-supplied intensity leaves under
   existing `color` / `colors` (see
   [Heatmap color tokens](#heatmap-color-tokens)). No new
   top-level token group.
6. **Blog counting.** Posts, Notes, and Series chapters with
   `draft: false` only. One unit per published entry per
   `publishedAt` UTC day. Series index documents do not
   count.
7. **HTB history cap.** Keep the full 52-week grid. Days
   outside the HTB payload stay empty for HTB. Cumulative
   merges whatever HTB returned. `limitedHistory` marks a
   successful non-empty feed whose oldest mapped day is
   after `startWeekSunday`; do not shrink the grid.
8. **Year control.** Rolling 52 weeks only. No year picker
   and no LeetCode `activeYears` UI in v1.

## Paths and artifacts

| Path | Role |
| --- | --- |
| `apps/main/src/data/activity-config.json` | Committed non-secret config (`LEETCODE_USERNAME`, optional `HTB_USER_ID`) |
| `apps/main/src/data/activity-snapshot.json` | Committed snapshot the static build embeds (LeetCode + optional HTB only) |
| `scripts/activity/snapshot.ts` | Server-side snapshot producer (Node, repository root) |
| Generated CSS / theme from `SDD/design/tokens/tokens.json` | Intensity + chrome tokens only; no hard-coded heatmap hex in app CSS |

`HTB_APP_TOKEN` is a CI / Cloudflare secret (or runner env)
for the producer only. It MUST NEVER appear in committed
config, snapshot JSON, client HTML, or browser network
responses.

## Site config schema

Exact committed file
`apps/main/src/data/activity-config.json`:

```json
{
  "leetcodeUsername": "",
  "htbUserId": ""
}
```

| Field | Type | Rules |
| --- | --- | --- |
| `leetcodeUsername` | string | Public LeetCode username. Configured iff `trim() !== ""`. Maps to PRD `LEETCODE_USERNAME`. |
| `htbUserId` | string | Public HTB user id path segment. Configured iff `trim() !== ""`. Maps to PRD `HTB_USER_ID`. |

- Extra keys are forbidden in Implement (unknown-key fail).
- Values are trimmed at read time with
  `String.prototype.trim`. The producer and build MUST use
  trimmed values.
- Empty or whitespace-only means that source is
  unconfigured.
- Owner fills `leetcodeUsername` (and optional `htbUserId`)
  before Gate 7 Feature; Implement may ship empty strings
  until then.

## Snapshot schema

Exact committed file
`apps/main/src/data/activity-snapshot.json`. UTF-8 JSON,
stable key order as below for human review (tests may
normalize whitespace).

```json
{
  "generatedAt": "2026-12-21T12:00:00.000Z",
  "windowEnd": "2026-12-21",
  "leetcode": {
    "available": false,
    "streak": 0,
    "totalActiveDays": 0,
    "days": {}
  },
  "htb": {
    "available": false,
    "limitedHistory": false,
    "days": {}
  }
}
```

| Field | Type | Rules |
| --- | --- | --- |
| `generatedAt` | string | ISO-8601 UTC instant with `Z` (ECMAScript `Date` JSON form). |
| `windowEnd` | string | UTC calendar day `YYYY-MM-DD` that ends the rolling window. Normatively the UTC calendar day of `generatedAt`. |
| `leetcode.available` | boolean | `true` only when the producer obtained a usable public calendar for the configured username. |
| `leetcode.streak` | number | Non-negative integer. Upstream LeetCode `streak` when available; otherwise `0`. |
| `leetcode.totalActiveDays` | number | Non-negative integer. Upstream `totalActiveDays` when available; otherwise `0`. |
| `leetcode.days` | object | Map of `YYYY-MM-DD` → positive integer count (submissions that day). Omit zero days. |
| `htb.available` | boolean | `true` only when HTB was configured and the producer obtained a usable activity payload. |
| `htb.limitedHistory` | boolean | Per [limitedHistory rule](#hack-the-box-fetch-server-side-only): `true` only for a non-empty HTB feed whose oldest mapped day is strictly after the grid start Sunday; empty feed is `false`. |
| `htb.days` | object | Map of `YYYY-MM-DD` → positive integer count of mapped solves that day. Omit zero days. |

Day keys are UTC calendar days. Counts are finite integers
`>= 1`. Blog days are NOT stored in the snapshot; the build
computes them from content.

### Grid calendar and activity window

The rolling 52-week view is defined by the grid first so
column count and eligible days stay jointly testable.

1. Let `windowEnd` be the UTC calendar day above.
2. Let `endWeekSunday` be the UTC Sunday on or before
   `windowEnd`.
3. Let `startWeekSunday` be `endWeekSunday` minus
   `51 * 7` UTC days.
4. The grid has exactly **52** columns. Column `i`
   (`0` = oldest … `51` = newest) starts at
   `startWeekSunday + i * 7` days.
5. Row `w` (`0` = Sunday … `6` = Saturday) in column `i`
   is the UTC day `startWeekSunday + i * 7 + w`.
   That yields exactly `52 * 7 = 364` cells.
6. **Activity-eligible days** are grid dates `d` with
   `startWeekSunday <= d <= windowEnd`. Producer day maps,
   Blog counts, intensity, metrics, and tooltips use only
   those days. Missing source data on an eligible day is
   intensity level `0`.
7. **Padding days** are grid dates `d` with
   `d > windowEnd` (the remainder of the newest week after
   the snapshot day). They render at level `0`, are
   excluded from metrics and cumulative counts, and are
   not keyboard-focusable.
8. There are no grid dates before `startWeekSunday`. The
   older bound of the rolling view is `startWeekSunday`,
   not `windowEnd - 363` (those two coincide only when
   `windowEnd` is a Saturday).

When this Spec says “rolling window” or “window,” it means
activity-eligible days unless it names padding days
explicitly. Snapshot `leetcode.days` / `htb.days` keep only
eligible days (drop `d < startWeekSunday` and
`d > windowEnd`).

## Snapshot producer

Command (repository root): a Node script at
`scripts/activity/snapshot.ts`, invoked via a root
`package.json` script the Plan names (for example
`pnpm activity:snapshot`). It runs in CI / scheduled
workflow or on an owner machine with secrets — never inside
the `apps/main` Astro build and never in the browser.

### Freshness

- A scheduled GitHub Actions workflow SHALL run the producer
  at least once per UTC day (`cron` at a fixed UTC hour the
  Plan names, plus `workflow_dispatch`).
- The live site shows whatever snapshot is committed when
  that release build runs. `generatedAt` / `windowEnd` are
  the freshness markers in the JSON.
- There is no runtime edge re-fetch and no maximum-staleness
  hard-fail in the Astro build: a stale committed snapshot
  still builds. Operator recovery is re-running the
  producer workflow.

### Inputs

1. Read `apps/main/src/data/activity-config.json`.
2. Resolve `HTB_APP_TOKEN` from `process.env` only (trimmed
   non-empty string means present).
3. Compute `generatedAt` as the run's current UTC instant
   and `windowEnd` as that instant's UTC calendar day.

### LeetCode fetch (server-side only)

WHEN `leetcodeUsername` is configured, the producer SHALL:

1. `POST` to exact URL `https://leetcode.com/graphql` with
   `content-type: application/json`.
2. Send a GraphQL request whose operation selects
   `matchedUser(username: <trimmed username>) {
     userCalendar { activeYears streak totalActiveDays
     submissionCalendar }
   }` (year argument optional when upstream returns the
   default calendar covering needed years; when a year
   argument is required to fill the window, request each
   UTC year that intersects the window and merge
   `submissionCalendar` maps).
3. Parse `submissionCalendar` as a Unix-timestamp-seconds →
   count map. IF the upstream field is a JSON string, THEN
   parse that string as JSON first. Timestamps convert to
   UTC `YYYY-MM-DD` keys; counts for the same day sum.
4. Keep only activity-eligible days
   (`startWeekSunday <= d <= windowEnd`).
5. Set `leetcode.available` to `true`, `streak` and
   `totalActiveDays` from upstream integers (or `0` when
   missing/non-integer), and `days` from the merged map.

IF username is unconfigured, OR `matchedUser` is null /
private / missing, OR the request throws / non-OK / JSON
fails, THEN set `leetcode.available` to `false`,
`streak` `0`, `totalActiveDays` `0`, `days` `{}`. Do not
fail the whole snapshot for LeetCode alone.

The producer SHALL NOT use a browser, Playwright, or a CORS
proxy. The Astro build SHALL NOT perform this fetch.

### Hack The Box fetch (server-side only)

HTB is configured for the producer iff both hold after trim:

1. `htbUserId` from config is a non-empty string.
2. `process.env.HTB_APP_TOKEN` is a non-empty string.

WHEN HTB is configured, the producer SHALL:

1. `GET`
   `https://www.hackthebox.com/api/v4/profile/activity/{user_id}`
   where `{user_id}` is the trimmed id.
2. Set header `Authorization` to
   `Bearer <trimmed HTB_APP_TOKEN>`.
3. Map each activity item whose type is machine, challenge,
   fortress, or endgame (case-insensitive type / category
   field the Plan locks to the upstream JSON shape) with a
   parseable date into one count increment on that UTC day.
4. Keep only activity-eligible days in `htb.days`.
5. Set `htb.available` to `true` and set `limitedHistory`
   per the rule below.

**`limitedHistory` (normative).** After a successful HTB
response parse, consider every mapped activity date in the
raw response (including days outside the eligible range):

1. IF there are zero mapped activities, THEN
   `limitedHistory` is `false` (empty history, not a
   truncated shorter-than-52-week feed).
2. ELSE IF the oldest mapped UTC day is strictly after
   `startWeekSunday`, THEN `limitedHistory` is `true`
   (the feed does not reach the start of the 52-week
   grid).
3. ELSE (`oldest mapped UTC day <= startWeekSunday`)
   `limitedHistory` is `false` (the feed covers back to
   the grid start; older days are still omitted from
   `htb.days`).

Days outside the activity-eligible range are omitted from
`htb.days`. This matches Gate 2 Open Q7: note limited
history when HTB's returned window is shorter than 52
weeks; keep the full grid with empty cells for missing
days.

IF HTB is unconfigured, OR the request throws / non-OK /
JSON fails, THEN set `htb.available` to `false`,
`limitedHistory` to `false`, `days` to `{}`. Do not fail the
whole snapshot for HTB alone.

The producer SHALL NEVER write `HTB_APP_TOKEN` into the
snapshot or any other committed file. Error strings MUST NOT
include the token.

### Producer outputs and exit

1. Write the snapshot object to
   `apps/main/src/data/activity-snapshot.json`.
2. Exit `0` when the file was written, even if LeetCode
   and/or HTB are unavailable.
3. Exit non-zero only on config/snapshot IO or unexpected
   script failure (stderr one line
   `activity: <location>: <reason>`).

A scheduled GitHub Actions workflow (Plan names the file)
runs this producer with `HTB_APP_TOKEN` when set and commits
or proposes the updated snapshot. Exact workflow shape is
Plan-owned; this Spec requires that production builds read
only the committed snapshot + first-party Blog content.

## Build-time Blog activity

At `apps/main` build (and in unit tests with fixtures), Blog
days are computed from Abindran Blog content collections in
this monorepo:

| Collection | Counts? |
| --- | --- |
| `posts` | Yes, when `draft: false` |
| `notes` | Yes, when `draft: false` |
| `chapters` | Yes, when `draft: false` |
| `series` (index YAML) | No |

For each counted entry, take `publishedAt` as `YYYY-MM-DD`
(already a UTC day string in shipped content schema). Add
`1` to that day's Blog count. Drafts (`draft: true`) add
`0`. Entries outside the activity-eligible day range are
ignored for the grid. No external Blog API.

The build merges Blog with snapshot LeetCode/HTB in memory
for views; it does not rewrite the snapshot file.

## Intensity levels

For the selected view's per-day count `n` (non-negative
integer):

| `n` | Level | Light token | Dark token |
| --- | --- | --- | --- |
| `0` | 0 | `heatmap-0` | `dark-heatmap-0` |
| `1` | 1 | `heatmap-1` | `dark-heatmap-1` |
| `2`–`3` | 2 | `heatmap-2` | `dark-heatmap-2` |
| `4`–`6` | 3 | `heatmap-3` | `dark-heatmap-3` |
| `≥ 7` | 4 | `heatmap-4` | `dark-heatmap-4` |

Cell fill uses `var(--color-<token>)` only (generated
custom properties). Dark theme rules select the
`dark-heatmap-*` leaves the same way other `dark-*` colors
are selected on `apps/main`.

## Heatmap color tokens

Owner-supplied leaves under `color` / `colors` (no new
top-level group):

| Token | Hex |
| --- | --- |
| `heatmap-0` | `#ebedf0` |
| `heatmap-1` | `#9be9a8` |
| `heatmap-2` | `#40c463` |
| `heatmap-3` | `#30a14e` |
| `heatmap-4` | `#216e39` |
| `dark-heatmap-0` | `#161b22` |
| `dark-heatmap-1` | `#0e4429` |
| `dark-heatmap-2` | `#006d32` |
| `dark-heatmap-3` | `#26a641` |
| `dark-heatmap-4` | `#39d353` |

These values are recorded in `tokens.json` and `DESIGN.md`
with this Spec. Implement SHALL NOT invent competing
heatmap hex values.

## Cumulative merge and metrics

### Per-day merge

For each activity-eligible UTC day `d`:

- `leetcodeCount` = snapshot `leetcode.days[d]` or `0`
  when unavailable / missing.
- `blogCount` = build-time Blog map `[d]` or `0`.
- `htbCount` = snapshot `htb.days[d]` or `0` when
  unavailable / missing.
- Cumulative count = `leetcodeCount + blogCount + htbCount`.

Unavailable sources contribute `0` and do not block the
merge.

### Breakdown (All view)

Focused/hovered day breakdown lists only sources that are
available OR have a positive count for that day:

- Label `LeetCode` with count when `leetcode.available` or
  `leetcodeCount > 0`.
- Label `Blog` with count always (Blog is first-party;
  count may be `0`).
- Label `Hack The Box` with count when `htb.available` or
  `htbCount > 0`.

When a source is unavailable and count is `0`, omit it from
the breakdown (or show a single unavailable note for that
source on the source's own view — not as a blocking error
on All).

### Streaks and active days

**Active day:** count for that view `>= 1` on an
activity-eligible day.

**Computed streak:** length of the consecutive active-day
run ending on `windowEnd`. IF `windowEnd` is inactive for
that view, THEN streak is `0`.

**Active days (window):** number of active days among
activity-eligible days for that view.

| View | Streak metric | Active-days metric |
| --- | --- | --- |
| LeetCode | Upstream `leetcode.streak` when available; else `0` | Upstream `leetcode.totalActiveDays` when available; else window active days from `leetcode.days` |
| Blog | Computed streak on Blog counts | Window active days on Blog counts |
| Hack The Box | Computed streak on HTB counts when available; else `0` | Window active days on HTB counts when available; else `0` |
| All (Cumulative) | Computed streak on cumulative counts | Window active days on cumulative counts |

LeetCode streak MUST NOT be replaced by a recomputed
substitute on the LeetCode view when `available` is true.

## UI contract (`apps/main`)

### Section

- Heading: `Activity` (`h2`).
- Placement: after Latest posts, before Connect.
- View switcher options, in order:
  1. Visible label `All`; accessible name
     `All (Cumulative)`
  2. `LeetCode`
  3. `Blog`
  4. `Hack The Box`
- Default selected view: All (Cumulative) — the `All`
  control above.
- Switching views updates grid + metrics without a full
  page navigation (client island or equivalent; no
  LeetCode/HTB network from the client).
- View switcher controls meet `min-height` / `min-width`
  `var(--spacing-touch)`.

### Grid

- GitHub-style contribution grid for the rolling window.
- Orientation: weeks as columns, oldest week on the left,
  newest on the right; days of week as rows, Sunday at the
  top through Saturday at the bottom (GitHub-equivalent).
- One cell per UTC day in the window.
- Intensity from [Intensity levels](#intensity-levels).
- No year picker.

### Tooltips / accessible names

Each day cell is keyboard-focusable (`tabindex="0"` or
native focusable control). Pointer hover and keyboard focus
both reveal detail that includes:

- The UTC date as `YYYY-MM-DD` (or an equivalent readable
  date string that still includes the calendar day), and
- Per-source counts for the selected view (single source
  count on LeetCode/Blog/HTB views; All uses the breakdown
  rules above).

### Unavailable / empty states

| Case | Behavior |
| --- | --- |
| LeetCode unconfigured or `available: false` | LeetCode view shows clear unavailable/empty copy; grid empty intensity; streak/active `0`. Other views and homepage sections remain. |
| HTB unconfigured or `available: false` | Hack The Box view shows clear unavailable/empty copy; no token leakage. All / Blog / LeetCode remain. |
| HTB `limitedHistory: true` | HTB view may note limited history; grid stays 52 weeks with empty cells where HTB had no days. |
| Only Blog data | All (Cumulative) equals Blog. |
| Zero Blog publishes in window | Blog grid all level `0`; metrics `0`; no throw. |

Activity MUST NOT break Hero/bio, Featured projects, Latest
posts, or Connect when external sources fail.

### SDD alignment (at Deliver)

At Gate 12 Deliver, update
[003 homepage composition](../003-main-site/spec.md)
so `REQ-MAIN-001` lists Activity as the fifth section after
Latest posts and before Connect without recycling that ID.
Move this Spec tree to `SDD/specs/007-activity-heatmap/`.
Gate 12 applied those edits.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-HEAT-001

The system shall render an Activity section on the
`abindran.com` homepage (`apps/main`) with a view switcher
whose options are All, LeetCode, Blog, and Hack The Box in
that order. The default selected view shall be All
(Cumulative). The section shall sit after Latest posts and
before Connect. The Blog nav link and other shipped
homepage sections shall remain.

- Given a built `apps/main` homepage
- When a visitor opens `https://abindran.com/`
- Then an Activity section is present with the four view
  options, All selected by default, and the section appears
  after Latest posts and before Connect

- Given the Activity section is visible
- When the visitor selects Blog
- Then the grid and metrics switch to the Blog source view
  without a full page navigation

### REQ-HEAT-002

The system shall render the selected view as a GitHub-style
contribution grid per
[Grid calendar and activity window](#grid-calendar-and-activity-window):
exactly 52 week columns (oldest left), Sunday–Saturday
rows, intensity levels `0`–`4` from
[Intensity levels](#intensity-levels) driven only by owner
heatmap tokens for activity-eligible days
(`startWeekSunday <= d <= windowEnd`), with padding cells
(`d > windowEnd`) at level `0` and not keyboard-focusable.

- Given a snapshot `windowEnd` of `2026-12-21` (a Monday)
- When a visitor views All or a single source
- Then the grid has exactly 52 columns, `endWeekSunday` is
  `2026-12-20`, `startWeekSunday` is `2025-12-28`, every
  activity-eligible day has a cell, days after
  `2026-12-21` through `2026-12-26` in the last column are
  level `0` and not keyboard-focusable, and no
  activity-eligible day lacks a cell

### REQ-HEAT-003

WHEN `leetcodeUsername` in
`apps/main/src/data/activity-config.json` is configured as
a non-empty trimmed string, the system shall obtain LeetCode
calendar data only from the server-side snapshot producer
calling `https://leetcode.com/graphql` with
`userProfileCalendar` /
`matchedUser { userCalendar { … submissionCalendar } }` as
locked in [Snapshot producer](#snapshot-producer), never
from browser JavaScript and never from the `apps/main`
Astro build network. The static build shall read
`leetcode` from
`apps/main/src/data/activity-snapshot.json`. LeetCode
official streak on the LeetCode view shall be the snapshot
`leetcode.streak` value when available.

- Given config username is set and the snapshot has
  `leetcode.available` true, `streak` `12`, and a non-empty
  `days` map
- When the Activity section loads the LeetCode view
- Then the grid reflects those submission days and counts,
  the LeetCode streak metric shows `12`, and no browser or
  Astro-build request is made to `leetcode.com`

### REQ-HEAT-004

The system shall compute Blog activity deterministically at
build time from published Abindran Blog entries in this
monorepo (Posts, Notes, and Series chapters with
`draft: false`), using each entry's `publishedAt` calendar
day as one activity unit on that UTC day. Draft entries
shall not count. Series index documents that are not
chapters shall not count. No external Blog API shall be
required.

- Given three published posts on `2026-01-10` and one draft
  on that day
- When the Blog view renders for a window that includes
  that day
- Then that day shows Blog count `3` and the draft does not
  contribute

- Given zero published entries in the window
- When the visitor selects Blog
- Then the grid shows empty intensity for every day and the
  Blog metrics show zero active days without errors

### REQ-HEAT-005

WHILE both trimmed `htbUserId` in activity config and
`HTB_APP_TOKEN` in the producer environment are non-empty
and the producer's HTB fetch succeeds, the system shall
expose Hack The Box per-day counts from snapshot `htb.days`
on the Hack The Box view, produced server-side from
`GET https://www.hackthebox.com/api/v4/profile/activity/{user_id}`
with `Authorization: Bearer <HTB_APP_TOKEN>` mapping
machine, challenge, fortress, and endgame solves as locked
above. IF either id or token is missing or empty, OR the
upstream fails, THEN snapshot `htb.available` is false, the
Hack The Box view shows a clear unavailable or empty state,
and All, LeetCode (when available), and Blog still render.
The system shall NEVER send `HTB_APP_TOKEN` to the browser
or commit it. The Astro build shall not call HTB.

- Given snapshot `htb.available` true with two solves on one
  day
- When the visitor selects Hack The Box
- Then that day shows count `2` from those solve types

- Given HTB is unconfigured or `available` false
- When the visitor opens All or Hack The Box
- Then Cumulative and other available views still render,
  Hack The Box does not break the page, and no HTB token
  appears in client HTML or browser network responses

### REQ-HEAT-006

WHEN the visitor selects All, the system shall merge
LeetCode, Blog, and Hack The Box (when available) activity
for each day into one combined count for intensity and shall
expose a per-day breakdown that lists each contributing
source and its count for the focused day per
[Cumulative merge and metrics](#cumulative-merge-and-metrics).
Unavailable sources shall contribute zero and shall not
block the merge of available sources.

- Given LeetCode count `2` and Blog count `1` on the same
  day and HTB unavailable
- When the visitor selects All and focuses that day
- Then the cell intensity uses combined count `3` and the
  breakdown shows LeetCode `2` and Blog `1` without a
  blocking HTB error

### REQ-HEAT-007

The system shall show streak and active-day metrics for the
selected view per
[Streaks and active days](#streaks-and-active-days):
LeetCode official `streak` (and `totalActiveDays` when
available) on the LeetCode view; computed active days and
computed streaks for Blog, Hack The Box, and All over the
same window. A computed streak shall be the length of the
consecutive active-day run ending on `windowEnd` (zero when
that end day is inactive). Metrics shall update when the
view switcher changes.

- Given Blog publishes on three consecutive days ending on
  `windowEnd`
- When the visitor selects Blog
- Then Blog active days is at least `3` and Blog streak is
  `3`

- Given LeetCode snapshot streak is `12` and `available`
  true
- When the visitor selects LeetCode
- Then the LeetCode streak metric equals `12` from the
  snapshot rather than a recomputed substitute

### REQ-HEAT-008

The system shall make each day cell keyboard-focusable and
shall expose an accessible name or tooltip for the focused
or hovered day that includes the date and the per-source
counts relevant to the selected view (for All, the
breakdown of available sources). Pointer hover and keyboard
focus shall both reveal that detail. Touch targets for the
view switcher shall meet the `touch` minimum from design
tokens.

- Given a day with Blog count `1` in the Blog view
- When a keyboard user tabs to that cell
- Then the cell receives visible focus and an accessible
  name or tooltip includes that date and Blog count `1`

### REQ-HEAT-009

The system shall style the Activity section exclusively
with generated CSS custom properties from
`SDD/design/tokens/tokens.json`, including owner-supplied
heatmap intensity leaves `heatmap-0`–`heatmap-4` and
`dark-heatmap-0`–`dark-heatmap-4` under the existing
`color` group (matching `colors` in `DESIGN.md`) with the
exact hex values in
[Heatmap color tokens](#heatmap-color-tokens). The system
shall introduce zero agent-invented color values and shall
NOT add a new top-level token group. Intensity SHALL NOT
rely on color alone: day count and date remain available
through the accessible name / tooltip from
`REQ-HEAT-008` (WCAG 1.4.1). The owner-accepted
GitHub-style green scale is used as supplied; Implement
SHALL NOT replace those hex values to chase fill-vs-surface
contrast ratios.

- Given the owner-supplied heatmap intensity tokens in
  `tokens.json` / `DESIGN.md`
- When Stylelint, `pnpm lint:design-values`,
  `pnpm design:lint`, and `pnpm design:drift` run against
  Activity styles
- Then those checks pass with no hard-coded heatmap colors

- Given a focused day cell with Blog count `1`
- When a keyboard or pointer user reads the cell detail
- Then the accessible name or tooltip states the date and
  count so intensity is not color-only, while the cell fill
  still uses the locked `heatmap-*` / `dark-heatmap-*`
  custom properties

### REQ-HEAT-010

IF `leetcodeUsername` is missing or empty, OR the snapshot
has `leetcode.available` false (private calendar / null
`matchedUser` / upstream error / producer skip), THEN the
LeetCode view shall show a clear unavailable or empty
state, and Blog, All from remaining sources, and the rest
of the homepage shall still render. IF every external
source is unavailable and only Blog data exists, THEN All
shall equal Blog. The Activity section shall not throw away
the pre-rendered homepage or break Projects, Latest posts,
or Connect.

- Given LeetCode unavailable and HTB unavailable
- When a visitor loads `https://abindran.com/`
- Then Blog and Cumulative-from-Blog still render inside
  Activity, and Hero, Projects, Latest posts, and Connect
  remain usable

## Unit test verification plan

Tests ship with Implement (Gate 8–9), not in this Gate 3
Spec PR. Follow
[traceability](../../_shared/traceability.md). Planned
coverage:

| Case | Assertion focus | REQ |
| --- | --- | --- |
| Config trim / empty | Whitespace username ⇒ LeetCode unconfigured; both HTB id + token required | `REQ-HEAT-003` / `REQ-HEAT-005` |
| LeetCode calendar parse | String `submissionCalendar` JSON; timestamp → UTC day; window filter | `REQ-HEAT-003` |
| LeetCode failure | Null `matchedUser` / thrown fetch ⇒ `available: false`, file still written | `REQ-HEAT-003` / `REQ-HEAT-010` |
| HTB map | Machine/challenge/fortress/endgame dates → day counts; Bearer header; token not in snapshot | `REQ-HEAT-005` |
| HTB failure / unconfigured | `available: false`; All still merges Blog (+ LeetCode) | `REQ-HEAT-005` / `REQ-HEAT-010` |
| Blog counts | Three posts + one draft same day ⇒ `3`; series index ignored; chapters count | `REQ-HEAT-004` |
| Intensity thresholds | Counts `0,1,2,3,4,6,7` → levels `0,1,2,2,3,3,4` | `REQ-HEAT-002` / `REQ-HEAT-009` |
| Cumulative merge | LeetCode `2` + Blog `1` + HTB unavailable ⇒ `3` + breakdown | `REQ-HEAT-006` |
| Computed streak | Three Blog days ending `windowEnd` ⇒ streak `3`; inactive end ⇒ `0` | `REQ-HEAT-007` |
| LeetCode streak | Uses snapshot `streak`, not recomputed | `REQ-HEAT-007` |
| Grid geometry | Exactly 52 Sunday-start columns; for `windowEnd` `2026-12-21`, `startWeekSunday` `2025-12-28`, padding after end non-focusable | `REQ-HEAT-002` |
| HTB limitedHistory | Empty feed ⇒ false; oldest after `startWeekSunday` ⇒ true; oldest on/before `startWeekSunday` ⇒ false | `REQ-HEAT-005` |
| No build network | Build helpers never call `leetcode.com` or `hackthebox.com` | `REQ-HEAT-003` / `REQ-HEAT-005` |
| Token usage | Activity CSS uses only `var(--color-heatmap-*)` / dark leaves | `REQ-HEAT-009` |

Primary Vitest homes (Plan may refine):
`tests/main/activity-*.test.ts` and/or
`tests/activity/snapshot.test.ts`. Playwright
`automation/main/home.spec.ts` (or
`automation/main/activity.spec.ts`) covers section order,
view switcher, keyboard focus / accessible name chrome for
`REQ-HEAT-001` / `REQ-HEAT-008` / `REQ-HEAT-010`.

## Traceability matrix

Tests ship with the implementation that makes the
requirement active. Follow
[traceability](../../_shared/traceability.md).

| REQ | Vitest | Playwright |
| --- | --- | --- |
| `REQ-HEAT-001` | `tests/main/activity-section.test.ts` (or Plan-refined path) | `automation/main/home.spec.ts` or `automation/main/activity.spec.ts` |
| `REQ-HEAT-002` | `tests/main/activity-grid.test.ts` | `automation/main/activity.spec.ts` |
| `REQ-HEAT-003` | `tests/activity/snapshot.test.ts` | none |
| `REQ-HEAT-004` | `tests/main/activity-blog.test.ts` | none |
| `REQ-HEAT-005` | `tests/activity/snapshot.test.ts` | none |
| `REQ-HEAT-006` | `tests/main/activity-merge.test.ts` | `automation/main/activity.spec.ts` |
| `REQ-HEAT-007` | `tests/main/activity-metrics.test.ts` | `automation/main/activity.spec.ts` |
| `REQ-HEAT-008` | none required beyond a11y helpers if extracted | `automation/main/activity.spec.ts` |
| `REQ-HEAT-009` | `tests/styles/design-values.test.ts` / stylelint coverage | none |
| `REQ-HEAT-010` | `tests/main/activity-degrade.test.ts` | `automation/main/home.spec.ts` or `activity.spec.ts` |

These IDs become active for the traceability checker when
this feature's status phase enters Implement (or later).
They are not active during this Gate 3 Spec pull request.

## Owner-only

The agent lists these and does not work around them.

- Approving this spec at Gate 4 (owner pre-approved
  proceeding through Spec and Plan on 2026-12-21 once
  fresh-context review passes).
- Owner review and squash-merge of the pull request.
- Supplying `leetcodeUsername` (and optional `htbUserId`)
  in committed activity config before Gate 7 Feature.
- Supplying CI / environment secret `HTB_APP_TOKEN` when
  HTB fetch should run, and confirming the HTB profile is
  public.
- Pausing after Gate 5–6 Plan for owner review before
  Feature.
- Production deploy via the release workflow only.

## Out of scope

- Heatmap UI on `blog.abindran.com`.
- Browser or Astro-build network calls to LeetCode or HTB.
- Client-side CORS proxies.
- GitHub, Codeforces, AtCoder, or other platform grids.
- Year picker / `activeYears` UI.
- Editing activity history from Keystatic.
- Inventing heatmap tokens or a new top-level token group.
- Application feature code in this Gate 3 Spec pull request
  (token leaf placement in design source is allowed).
- Editing Delivered `003-main-site` homepage section lists
  outside Gate 12 Deliver of this feature.
- Gate 5 Plan or implementation in this pull request.
- Deploy or merge by the agent.

## Open questions

None. Defaults locked by the approved PRD and this Spec:

1. **Primary surface.** `abindran.com` only.
2. **Homepage order.** After Latest posts, before Connect;
   `REQ-MAIN-001` prose revised at Deliver.
3. **Ingestion.** Committed snapshot from
   `scripts/activity/snapshot.ts`; Blog at build; no Astro
   or browser upstream fetches.
4. **Config.** `apps/main/src/data/activity-config.json`
   with `leetcodeUsername` and `htbUserId`.
5. **Tokens.** `heatmap-0`–`heatmap-4` and
   `dark-heatmap-0`–`dark-heatmap-4` with the hex table
   above.
6. **Blog counting.** Posts, Notes, chapters only.
7. **HTB truncation.** Full 52-week grid; `limitedHistory`
   when the HTB feed's oldest mapped day is strictly after
   `startWeekSunday` (shorter than 52 weeks); empty feed
   is not limited history.
8. **Year control.** Rolling 52 weeks only.
9. **Intensity thresholds.** `0→0`, `1→1`, `2–3→2`,
   `4–6→3`, `≥7→4`.
10. **Grid orientation.** Exactly 52 Sunday-start columns
    (oldest left); Sunday–Saturday rows; eligible days
    `startWeekSunday..windowEnd`; padding `d > windowEnd`
    non-focusable.
11. **LeetCode streak.** Upstream snapshot value on the
    LeetCode view when available.
12. **Freshness.** Producer at least daily via scheduled CI
    plus `workflow_dispatch`; site embeds committed
    snapshot; `generatedAt` is the freshness marker.
13. **All label.** Visible `All`; accessible name
    `All (Cumulative)`.

`status` values and transitions: [workflow](../../_shared/workflow.md).
