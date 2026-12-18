---
version: alpha
name: abindran.com
description: Visual identity scaffold for abindran.com and blog.abindran.com. Visual token values are pending owner input.
omitted:
  - section: colors
    reason: The owner has not supplied color values. tokens/tokens.json color is an empty object.
  - section: typography
    reason: The owner has not supplied font values. tokens/tokens.json fontFamily is an empty object.
  - section: spacing
    reason: The owner has not supplied spacing values. tokens/tokens.json spacing is an empty object.
  - section: rounded
    reason: The owner has not supplied radius values. tokens/tokens.json radius is an empty object.
  - section: motion
    reason: The owner has not supplied motion values.
  - section: components
    reason: Component tokens wait on the owner-supplied visual tokens.
---

# abindran.com

Visual token values are pending owner input. Agents must not
invent them. Normative values, once supplied, live in
`tokens/tokens.json` and in the token groups of this file.
This scaffold has prose only.

## Overview

abindran.com is the personal site. blog.abindran.com is the
blog. They share one visual identity. The look is not chosen
in this file. The owner supplies the palette, type, spacing,
radius, breakpoints, and z-index. Until those values exist,
UI work stops instead of guessing.

The blog is read on a phone and edited on a phone. The CMS
must stay usable in mobile Safari, including a PWA-friendly
layout, touch-friendly controls, a draft that survives a
reload, and one-tap publish. Cross-platform previews are part
of that same editing surface.

Personality, density, and tone of the visual system stay
unset on purpose. Fill them only from the owner's tokens.

## Colors

No color tokens are defined. `tokens/tokens.json` holds
`"color": {}`. Do not add a hex, a named color, or a
functional color here until the owner supplies it.

When the owner supplies values, record the same colors in
this file under `colors` and in `tokens/tokens.json` under
`color`. The codegen script reads the JSON file. See
`@tokens/tokens.json`.

## Typography

No font tokens are defined. `tokens/tokens.json` holds
`"fontFamily": {}`. Do not name a typeface, a size, or a
weight until the owner supplies it.

When the owner supplies values, record them in this file
under `typography` and in `tokens/tokens.json` under
`fontFamily`.

## Layout

No spacing or breakpoint tokens are defined.
`tokens/tokens.json` holds `"spacing": {}` and
`"breakpoint": {}`. Do not invent a grid, a max width, or a
spacing scale.

The layout must include an iPhone viewport. Mobile Safari is
a required surface for reading the blog and for the CMS.
Exact breakpoint values wait on the owner.

## Elevation & Depth

No z-index tokens are defined. `tokens/tokens.json` holds
`"zIndex": {}`. Do not invent a shadow, a scrim, or a layer
order. Elevation prose here will name the owner's z-index
tokens after they exist.

## Shapes

No radius tokens are defined. `tokens/tokens.json` holds
`"radius": {}`. Do not choose sharp or rounded corners until
the owner supplies `radius`.

## Motion & Micro-interaction

No motion tokens are defined. Do not add durations, delays,
or easing. Honor `prefers-reduced-motion` once motion values
exist. Do not invent those values now.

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
- Numbers, dates, and units: the owner still sets the display
  formats. Do not invent a date style in this scaffold.

## Components

Component contracts will live under `components/` as
design-spec files. None exist yet. Do not style a button, a
chip, or an input with hard-coded values. The iPhone CMS
needs touch-friendly controls, and the size of those
controls waits on the owner's spacing tokens.

## Do's and Don'ts

- Do wait for the owner to supply token values.
- Do keep `DESIGN.md` and `tokens/tokens.json` in agreement
  after those values exist.
- Do keep the CMS usable in mobile Safari on an iPhone.
- Don't invent a palette, a typeface, a radius, a spacing
  scale, or a z-index.
- Don't hard-code a design value in application or style code.
- Don't treat this scaffold's prose as a visual design.
