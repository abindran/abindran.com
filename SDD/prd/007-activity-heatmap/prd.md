---
status: Delivered
supersedes: []
---

# PRD: Activity heatmap (LeetCode, Blog, HTB)

## Problem

Shipped `abindran.com` (`apps/main`) shows bio, featured
projects, latest Abindran Blog posts, and Connect links, but
has no public record of day-to-day practice and writing
activity. Visitors cannot see LeetCode streak and submission
intensity, Abindran Blog publish cadence, or Hack The Box
solves in one place. Browser-side calls to LeetCode's public
GraphQL endpoint fail (no CORS headers). HTB's unofficial v4
activity API needs a bearer token and may be unavailable.
Blog publish days already live as first-party
`publishedAt` fields in this monorepo and need no external
API. The personal site needs a GitHub-style green-block
heatmap with per-source and cumulative views, server-side
ingestion only, and graceful degradation when a source is
missing or fails.

## Users

- **Visitors**, who open `abindran.com` to scan practice and
  writing activity across LeetCode, Abindran Blog, and
  optionally Hack The Box, including a combined view.
- **The owner (author)**, who supplies public usernames,
  optional HTB credentials, and owner-only heatmap intensity
  tokens so the section stays accurate and on-brand.
- **Operators**, who configure Cloudflare / CI secrets for
  any server-side HTB fetch used by the snapshot or Function
  path the Gate 2 decision locks.

## Goals

Add a public activity heatmap on `abindran.com` that shows
LeetCode, Abindran Blog, and optionally Hack The Box day
activity as a GitHub-style 52-week grid, with All
(Cumulative), LeetCode, Blog, and Hack The Box views,
streak and active-day metrics, accessible day detail, and
design-token styling. Tools and platform choices live in
[tech stack](../../project/tech-stack.md). Principles live
in [constitution](../../project/constitution.md). Domain
terms live in [glossary](../../project/glossary.md). Visual
tokens live in [DESIGN.md](../../design/DESIGN.md). Do not
restate those files.

- Homepage activity section with view switcher and 52-week
  grid: `REQ-HEAT-001`, `REQ-HEAT-002`.
- LeetCode calendar via server-side GraphQL only, with
  official streak and intensity from
  `submissionCalendar`: `REQ-HEAT-003`.
- Blog activity from first-party published content dates:
  `REQ-HEAT-004`.
- Optional Hack The Box activity that degrades cleanly:
  `REQ-HEAT-005`.
- Cumulative merge, streak / active-day metrics, and
  per-day breakdown: `REQ-HEAT-006`, `REQ-HEAT-007`.
- Accessible interaction and owner-supplied heatmap color
  tokens with light/dark parity: `REQ-HEAT-008`,
  `REQ-HEAT-009`.
- Graceful handling of private calendars, missing config,
  and upstream errors without breaking other homepage
  sections: `REQ-HEAT-010`.

## Non-goals

- Rendering the heatmap as the primary surface on
  `blog.abindran.com`. Abindran Blog remains the reading
  and CMS surface; this PRD's visitor UI ships on
  `abindran.com`.
- Browser-direct fetches to `https://leetcode.com/graphql`
  or to Hack The Box APIs (no CORS proxies, no leaking HTB
  tokens to the client).
- Inventing heatmap intensity colors or other visual token
  values. Tokens stay owner-supplied in
  `SDD/design/tokens/tokens.json` and
  `SDD/design/DESIGN.md`.
- Showing GitHub contribution graphs, third-party coding
  platforms beyond LeetCode and Hack The Box, or live
  contest standings.
- Replacing or forking Keystatic, changing release-tag
  deploy rules, or changing Cloudflare Pages project names.
- Merging or deploying this change.

## Owner-only

The agent MUST list these and MUST NEVER work around them.

- Approving this PRD (Gate 2), the Gate 3 spec, and the
  Gate 5 plan, and squash-merging pull requests.
- Supplying the public LeetCode username
  (`LEETCODE_USERNAME`) used for the public
  `userProfileCalendar` / `userCalendar` GraphQL query.
- Deciding whether Hack The Box is enabled and, when it is,
  supplying `HTB_USER_ID` and Cloudflare / CI secret
  `HTB_APP_TOKEN`, and confirming the HTB profile is public.
- Supplying heatmap intensity color token leaves (empty
  through high activity, light and dark) under the existing
  `color` group in `SDD/design/tokens/tokens.json` and the
  matching `colors` group in `SDD/design/DESIGN.md` before
  implementation styles land. The agent MUST NOT invent
  those values or add a new top-level token group.
- Choosing Gate 2 answers for the open questions below
  (defaults recommended in that section).
- Squash-only merge, with the pull request title as the
  squash commit message. Follow
  [git](../../_shared/skills/git/SKILL.md).

## Changes

- `REQ-HEAT-001` added. `abindran.com` gains an Activity
  homepage section with a view switcher for All
  (Cumulative), LeetCode, Blog, and Hack The Box.
- `REQ-HEAT-002` added. The section renders a GitHub-style
  rolling 52-week contribution grid with per-day intensity
  levels from owner-supplied heatmap tokens.
- `REQ-HEAT-003` added. LeetCode activity and official
  streak come from server-side
  `https://leetcode.com/graphql` (`userProfileCalendar` /
  `matchedUser.userCalendar`), never from browser JS.
- `REQ-HEAT-004` added. Blog activity days are computed at
  build time from published Abindran Blog entries'
  `publishedAt` dates in this monorepo.
- `REQ-HEAT-005` added. Hack The Box activity is optional
  via
  `GET https://www.hackthebox.com/api/v4/profile/activity/{user_id}`
  when configured, and degrades without breaking other
  views when unconfigured or when upstream fails.
- `REQ-HEAT-006` added. All (Cumulative) merges available
  sources into one grid and per-day breakdown.
- `REQ-HEAT-007` added. The section shows LeetCode's
  official streak plus computed active-day and streak
  metrics for each available source and for the cumulative
  view.
- `REQ-HEAT-008` added. Day cells support keyboard focus and
  accessible tooltips / names with per-source counts for
  the focused day.
- `REQ-HEAT-009` added. Heatmap colors and chrome use only
  generated design tokens, including owner-supplied
  heatmap intensity color leaves under existing `color` /
  `colors` with light and dark parity.
- `REQ-HEAT-010` added. Private LeetCode calendars, missing
  usernames, HTB gaps, and upstream errors degrade
  gracefully so LeetCode (when available), Blog,
  Cumulative, and the rest of the homepage still render.

At Gate 12 Deliver, shipped
`SDD/specs/003-main-site/spec.md` homepage composition that
still says four core sections revises to include Activity
as a fifth section in the order Gate 2 locks.
`REQ-MAIN-001` keeps its ID; only the section list and
order revise then. This Gate 1–2 PRD does not edit that
shipped spec.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).

### REQ-HEAT-001

The system shall render an Activity section on the
`abindran.com` homepage (`apps/main`) with a view switcher
whose options are All (Cumulative), LeetCode, Blog, and
Hack The Box. The default selected view shall be All
(Cumulative). The section shall sit after Latest posts and
before Connect (Open question 2; Gate 2 may pick another
order and then the Spec hardens that order). The Blog nav
link and other shipped homepage sections shall remain.

- Given a built `apps/main` homepage
- When a visitor opens `https://abindran.com/`
- Then an Activity section is present with the four view
  options, All (Cumulative) selected by default, and the
  section appears after Latest posts and before Connect

- Given the Activity section is visible
- When the visitor selects Blog
- Then the grid and metrics switch to the Blog source view
  without a full page navigation

### REQ-HEAT-002

The system shall render the selected view as a GitHub-style
contribution grid covering a rolling 52-week window ending
on the snapshot or request date locked by the Spec, with
one cell per day and discrete intensity levels driven only
by owner-supplied heatmap design tokens (including an empty
level). Intensity for a day shall increase with that view's
activity count for the day according to thresholds the Spec
locks.

- Given activity data spanning more than one week
- When a visitor views All (Cumulative) or a single source
- Then the grid shows weeks as columns (or the Spec-locked
  GitHub-equivalent orientation), days as cells, empty days
  at the empty token level, and higher counts at higher
  intensity token levels

### REQ-HEAT-003

WHEN `LEETCODE_USERNAME` is configured as a non-empty
string, the system shall obtain LeetCode calendar data only
from a server-side call to
`https://leetcode.com/graphql` using the public
`userProfileCalendar` operation /
`matchedUser { userCalendar(year) { activeYears streak
totalActiveDays submissionCalendar } }` shape, for the
year or years needed to fill the 52-week window. The system
shall parse `submissionCalendar` as a Unix-timestamp-to-
count map (JSON string inside the GraphQL JSON when the
upstream returns a string). The system shall NEVER call
that endpoint from browser JavaScript. LeetCode official
streak shall be the upstream `streak` value for the
LeetCode metrics.

- Given `LEETCODE_USERNAME` is set and the upstream returns
  a calendar with streak `12` and a non-empty
  `submissionCalendar`
- When the Activity section loads the LeetCode view
- Then the grid reflects submission days and counts from
  that calendar, the LeetCode streak metric shows `12`, and
  no browser request is made to `leetcode.com`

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

WHILE both `HTB_APP_TOKEN` and `HTB_USER_ID` are configured
as non-empty values and the owner's HTB profile is public,
the system shall fetch Hack The Box activity server-side
from the unofficial v4 profile activity endpoint
`GET https://www.hackthebox.com/api/v4/profile/activity/{user_id}`
with `Authorization: Bearer <HTB_APP_TOKEN>`, map dated
machine, challenge, fortress, and endgame solves into
per-day counts for the grid window, and expose them on the
Hack The Box view. IF either secret or id is missing or
empty, OR the upstream fails, OR the response is empty
beyond any history cap, THEN the Hack The Box view shall
show a clear unavailable or empty state, and All
(Cumulative), LeetCode (when available), and Blog shall
still render. The system shall NEVER send `HTB_APP_TOKEN`
to the browser.

- Given both HTB values are set and upstream returns two
  solves on one day
- When the visitor selects Hack The Box
- Then that day shows count `2` from those solve types

- Given HTB is unconfigured or upstream returns an error
- When the visitor opens All (Cumulative) or Hack The Box
- Then Cumulative and other available views still render,
  Hack The Box does not break the page, and no HTB token
  appears in client HTML or network responses meant for the
  browser

### REQ-HEAT-006

WHEN the visitor selects All (Cumulative), the system shall
merge LeetCode, Blog, and Hack The Box (when available)
activity for each day into one combined count for intensity
and shall expose a per-day breakdown that lists each
contributing source and its count for the focused day.
Unavailable sources shall contribute zero and shall be
omitted or marked unavailable in the breakdown without
blocking the merge of available sources.

- Given LeetCode count `2` and Blog count `1` on the same
  day and HTB unavailable
- When the visitor selects All (Cumulative) and focuses
  that day
- Then the cell intensity uses combined count `3` and the
  breakdown shows LeetCode `2` and Blog `1` without a
  blocking HTB error

### REQ-HEAT-007

The system shall show streak and active-day metrics for the
selected view: LeetCode official `streak` and
`totalActiveDays` (or Spec-locked window active days) on
the LeetCode view; computed active days and computed
streaks for Blog, Hack The Box, and All (Cumulative) over
the same 52-week window. A computed streak shall be the
length of the consecutive active-day run ending on the
window end date the Spec locks (zero when that end day is
inactive). Metrics shall update when the view switcher
changes.

- Given Blog publishes on three consecutive days ending on
  the window end date
- When the visitor selects Blog
- Then Blog active days is at least `3` and Blog streak is
  `3`

- Given LeetCode upstream streak is `12`
- When the visitor selects LeetCode
- Then the LeetCode streak metric equals `12` from upstream
  rather than a recomputed substitute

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
heatmap intensity color leaves under the existing `color`
group (and matching `colors` in `DESIGN.md`) for light and
dark modes that meet WCAG contrast for empty and active
cells against the section surface. The system shall
introduce zero agent-invented color values and shall NOT
add a new top-level token group. IF those heatmap intensity
leaves are not yet supplied, THEN implementation of heatmap
colors shall not proceed until the owner supplies them.

- Given owner-supplied heatmap intensity tokens in
  `tokens.json` / `DESIGN.md`
- When Stylelint, `pnpm lint:design-values`,
  `pnpm design:lint`, and `pnpm design:drift` run against
  Activity styles
- Then those checks pass with no hard-coded heatmap colors

### REQ-HEAT-010

IF `LEETCODE_USERNAME` is missing or empty, OR LeetCode
returns a private calendar / null `matchedUser` / upstream
error, THEN the LeetCode view shall show a clear
unavailable or empty state, and Blog, All (Cumulative)
from remaining sources, and the rest of the homepage shall
still render. IF every external source fails and only Blog
data exists, THEN All (Cumulative) shall equal Blog. The
Activity section shall not throw away the pre-rendered
homepage or break Projects, Latest posts, or Connect.

- Given LeetCode upstream errors and HTB unconfigured
- When a visitor loads `https://abindran.com/`
- Then Blog and Cumulative-from-Blog still render inside
  Activity, and Hero, Projects, Latest posts, and Connect
  remain usable

## Out of scope

- A second heatmap on `blog.abindran.com` reader chrome
  (unless Gate 2 explicitly widens scope).
- Client-side CORS proxies for LeetCode or HTB.
- GitHub, Codeforces, AtCoder, or other platform grids.
- Editing activity history from Keystatic (sources stay
  LeetCode, content dates, and HTB).
- Inventing heatmap tokens or a second brand palette.
- Agent merge or deploy.

## Open questions

1. **Primary surface.** Ship the visitor heatmap only on
   `abindran.com`, or also mirror a compact version on
   `blog.abindran.com`?
   - **Recommended default:** `abindran.com` only
     (`apps/main` Activity section).
2. **Homepage order.** Keep Activity after Latest posts and
   before Connect, or place it elsewhere among the shipped
   sections?
   - **Recommended default:** After Latest posts, before
     Connect. At Gate 12 Deliver, revise shipped
     `REQ-MAIN-001` four-section prose to five sections in
     that order without recycling the ID.
3. **Ingestion path.** Prefer a scheduled / build-time
   activity snapshot that the static `apps/main` build
   embeds (deterministic inputs; matches
   `output: 'static'` and the constitution), or a
   Cloudflare Pages Function with edge caching (live-ish
   data; requires a Function host—blog already has
   Functions; main is static-only today)?
   - **Recommended default:** Scheduled or CI snapshot
     JSON that the static `apps/main` build embeds as an
     input. The `apps/main` Astro build itself MUST NOT
     call LeetCode or Hack The Box. Blog days always come
     from first-party content at build. LeetCode and HTB
     are fetched only in the server-side snapshot
     producer, never from the browser and never from the
     Astro build network. Spec locks snapshot path,
     freshness, and failure behavior.
4. **`LEETCODE_USERNAME` storage.** Profile field on
   `@abindran/profile`, committed site config, or CI / Pages
   env var only?
   - **Recommended default:** Committed non-secret site
     config under `apps/main` (for example an activity
     config JSON) readable at snapshot and build time.
     Public username only. Not a Cloudflare secret. Not a
     `@abindran/profile` field in this feature (avoids a
     Deliver-time Person schema revision).
5. **Heatmap tokens.** Exact token names and hex values for
   empty→high intensity in light and dark modes?
   - **Recommended default:** Owner supplies named color
     leaves under existing `color` / `colors` before
     Implement. Agent does not invent values or top-level
     groups.
6. **Blog counting.** Count Posts + Notes + chapters only
   (recommended), or also series index documents?
   - **Recommended default:** Posts, Notes, and chapters
     only; one unit per published entry per `publishedAt`
     day.
7. **HTB history cap.** When HTB returns a truncated
   window shorter than 52 weeks, fill missing days as empty
   and note limited history in the HTB empty/unavailable
   copy, or hide older weeks?
   - **Recommended default:** Keep the 52-week grid; days
     outside the HTB payload stay empty for HTB; Cumulative
     still merges whatever HTB returned.
8. **Year control.** Rolling 52 weeks only, or also a year
   picker using LeetCode `activeYears`?
   - **Recommended default:** Rolling 52 weeks only for
     v1; no year picker.
