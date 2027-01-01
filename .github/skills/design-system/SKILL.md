---
name: design-system
description: Visual design framework, tokens, components, states, motion and anti-"AI slop" rules. Use for any CSS, component, screen or mockup work.
---

# Design system

Calm interface, dramatic moments. The question and the answers are the product; chrome recedes.

## Tokens

- All colour, type, space, radius, elevation, z-index and motion values come from CSS custom properties in one tokens file. No raw values in components.
- Two layers: primitives, then semantic roles (`--color-surface`, `--color-action`, `--color-correct`). Themes only remap roles.
- Spacing: 4/8 px scale. Type: a small fluid scale with `clamp()` in `rem`. Question text is at least 16 px.
- Prefer a system font stack. A self-hosted, openly licensed font needs a recorded decision.

## Components

- Define every state before building: default, hover, focus-visible, pressed, selected, locked, disabled, loading, correct, incorrect.
- Controls in one row share one height. Touch targets are at least 44 px.
- One primary action per view.
- One inline SVG icon set with a single stroke weight.
- Both players are visually equal. Colour never carries meaning alone; add icon, text or shape.

## Hierarchy

Essential is visible, contextual appears when relevant, advanced is collapsed. Do not add a card, border or label that carries no information.

## Avoid

Decorative gradients and glows, glassmorphism, emoji as icons, cards inside cards, everything centred in boxes, an icon on every heading, identical visual weight for all controls, filler subtitles, version numbers in the header.

## Motion

Only for reveal, commit, scoring and victory; animate `transform` and `opacity`. Honour `prefers-reduced-motion`. Motion never delays input or favours a player.

## Done when

Aligned to the grid at all target sizes, both themes pass WCAG 2.2 AA contrast, no layout shift on state changes.
