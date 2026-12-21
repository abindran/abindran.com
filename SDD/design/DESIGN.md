---
version: alpha
name: abindran.com
description: Minimal editorial visual identity for abindran.com and blog.abindran.com, with light and dark modes and mobile Safari / iPhone CMS touch-friendliness.
omitted:
  - section: components
    reason: Component contracts live under components/ as design-spec files and are not part of this token definition pass.
colors:
  primary: "#4338CA"
  bg: "#FFFFFF"
  surface: "#F8FAFC"
  border: "#E2E8F0"
  text: "#0F172A"
  text-muted: "#475569"
  accent: "#4338CA"
  accent-hover: "#3730A3"
  danger: "#DC2626"
  success: "#15803D"
  dark-bg: "#0B0F19"
  dark-surface: "#111827"
  dark-border: "#1E293B"
  dark-text: "#F1F5F9"
  dark-text-muted: "#94A3B8"
  dark-accent: "#818CF8"
  dark-accent-hover: "#A5B4FC"
  dark-danger: "#F87171"
  dark-success: "#4ADE80"
  heatmap-0: "#ebedf0"
  heatmap-1: "#9be9a8"
  heatmap-2: "#40c463"
  heatmap-3: "#30a14e"
  heatmap-4: "#216e39"
  dark-heatmap-0: "#161b22"
  dark-heatmap-1: "#0e4429"
  dark-heatmap-2: "#006d32"
  dark-heatmap-3: "#26a641"
  dark-heatmap-4: "#39d353"
typography:
  sans:
    fontFamily: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif'
    lineHeight: 1.7
  mono:
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  6: 24px
  8: 32px
  12: 48px
  16: 64px
  touch: 44px
  content: 720px
rounded:
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px
motion:
  micro:
    duration: 150ms
    timingFunction: ease-out
---

# abindran.com

Owner-supplied visual tokens for abindran.com and
blog.abindran.com. Normative values live in
`tokens/tokens.json` and in the token groups of this file.
Agents must not invent competing palette, type, spacing,
radius, breakpoint, or z-index values.

## Overview

abindran.com is the personal site. blog.abindran.com is the
blog. They share one visual identity: minimal editorial, calm
reading focus, light and dark modes, and mobile Safari /
iPhone CMS touch-friendliness.

The blog is read on a phone and edited on a phone. The CMS
must stay usable in mobile Safari, including a PWA-friendly
layout, touch-friendly controls (minimum `touch` target), a
draft that survives a reload, and one-tap publish.
Cross-platform previews are part of that same editing
surface.

## Colors

Light surfaces stay near white with slate neutrals. The brand
accent is indigo (`accent` / `accent-hover`). `primary`
matches `accent` so the design.md primary-color rule is
satisfied without a second brand hue. Dark mode uses near-ink
surfaces and a lighter indigo accent. Danger and success are
semantic only. Activity heatmap intensity uses GitHub-style
green leaves `heatmap-0` through `heatmap-4` (empty through
high) and matching `dark-heatmap-0` through `dark-heatmap-4`
for dark mode. Normative values are in `@tokens/tokens.json`.

## Typography

Inter (`sans`) is the prose and UI face, with an airy `1.7`
body reading line-height and a crisp editorial heading
hierarchy. JetBrains Mono (`mono`) is for code blocks, inline
code, and timestamps.

## Layout

Spacing is a compact 4px-based scale. `touch` is the minimum
iPhone Safari touch target. `content` is the calm editorial
reading measure.

- `mobile`: `390px`
- `sm`: `640px`
- `md`: `768px`
- `lg`: `1024px`
- `xl`: `1280px`

## Elevation & Depth

Layer order for sticky chrome, drawers, modals, and toasts.
No decorative shadow tokens in this pass.

- `base`: `0`
- `sticky`: `10`
- `drawer`: `20`
- `modal`: `30`
- `toast`: `40`

## Shapes

Small, restrained radii. Prefer `sm` and `md` for controls;
`full` only for circular affordances.

## Motion & Micro-interaction

Subtle `150ms` ease-out micro-transitions. Disable motion
under `prefers-reduced-motion: reduce`.

## Voice & Content Strategy

- Tone of voice: plain and specific. Say what the control
  does. Avoid slogans and filler.
- Capitalization: sentence case for headings, buttons, and
  labels, unless the owner sets another rule.
- Terminology: Post, Note, Series, Tag, Cross-post,
  Companion post, and Canonical URL. Use the
  [glossary](../project/glossary.md). Do not rename a Post
  to an article or a Note to a tweet.
- Button and action labels: a verb for the outcome. Publish
  publishes. Save draft stores a draft.
- Empty, loading, and error states: say what is missing or
  what failed, and name the next action.
- Numbers, dates, and units: follow the formats the owner
  sets for display. Do not invent a competing date style.

## Components

Component contracts will live under `components/` as
design-spec files. None exist yet. Do not style a button, a
chip, or an input with hard-coded values. The iPhone CMS
needs touch-friendly controls; use the `touch` spacing token
for minimum hit targets.

Shared editorial chrome (token-backed CSS only):

- Site header: sticky reading chrome with brand `h1` and a
  compact nav row. Nav destinations are text links with
  muted color, transparent fill, and a 2px current-page
  underline using `accent`. The theme toggle is a separate
  circular icon button (`radius.full`, `touch` square)
  with a moon icon in light mode and a sun icon in dark
  mode; accessible name and `title` stay `Use dark mode`
  / `Use light mode`. Every control keeps `touch`
  minimum height.
- Newsletter card: `surface` fill, `border` stroke,
  `radius.lg`, a `Newsletter` heading with a short
  editorial lede, and a wrapping row of email field plus
  indigo `accent` Subscribe button. Focus uses the
  `accent` ring. Stacks when the row cannot fit.
- Footer: calm muted text links, subtle top border, no
  default underline noise.
- Feed cards: quiet rules, mono badge pills, editorial
  title weight with `-0.02em` tracking, muted summaries.
- CMS companion panel: compact toolbar with tight gap and
  padding, dual Publish controls (top and bottom row with
  Discard draft), and a collapsible Previews drawer. No
  invented shadow tokens; depth comes from surface and
  border hierarchy.

## Do's and Don'ts

- Do keep `DESIGN.md` and `tokens/tokens.json` in agreement.
- Do use generated custom properties or Tailwind theme keys.
- Do keep the CMS usable in mobile Safari on an iPhone.
- Do honor `prefers-reduced-motion`.
- Don't invent a palette, a typeface, a radius, a spacing
  scale, or a z-index beyond these owner tokens.
- Don't hard-code a design value in application or style code.
