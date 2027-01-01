---
name: design-system
description: Visual design framework, tokens, components, states, motion and anti-"AI slop" rules. Use for any CSS, component, screen or mockup work.
---

# Design system

Calm interface, dramatic moments. The question and the answers are the product; chrome recedes.

## Tokens

- All colour, type, space, radius, elevation, z-index and motion values come from CSS custom properties in `src/ui/styles/tokens.css`, the only source of truth. No raw values in components; media and container query limits are the exception, because CSS cannot read properties there. Interaction timings live in `src/core/timing.js`.
- Two layers: primitives, then semantic roles (`--color-surface`, `--color-action`, `--color-correct`). Themes only remap roles.
- A new colour role uses `light-dark(var(--a), var(--b))` and gets its pairs in `tests/core/contrast.test.js`.
- Spacing: 4/8 px scale. Type: a small fluid scale with `clamp()` in `rem`. Question text is at least 16 px.
- Prefer a system font stack. A self-hosted, openly licensed font needs a recorded decision.

## Components

- Define every relevant state before building: default, hover, focus-visible, pressed, selected, highlighted, locked, disabled, loading, correct, incorrect. Show each in the lab.
- Look first in `src/ui/components/`: `button`, `hold-button`, `answer`, `timer`, `keypad`, `player-badge` (and score chip), `segmented`, `sheet`, `fallback`, `mascot`, `icon`.
- Controls in one row share one height. Touch targets are at least 44 px.
- One primary action per view.
- One inline SVG icon set with a single stroke weight.
- Both players are visually equal. Colour never carries meaning alone; add icon, text or shape.

## Tactile and calm (D-029)

- A raised control has a solid bottom edge (`--edge`). A press moves it down by that edge, at once and without a transition. Flat means it cannot be pressed: results, disabled, quiet buttons.
- A player's colour is the panel tint, the score chip and `--accent` (highlight, timer, lock). It never means right or wrong.
- Indigo is the action colour outside player highlights.
- Numbers that change use `tabular-nums` and reserve their width.

## Duel contract

- One `playerPanel`, used twice, with the same type step, sizes and structure. Layouts differ only through `.arena[data-setup]`.
- Within a screen a panel is updated in place. Never rebuild it while the other player may be pressing.
- After a commit every tile looks the same, whichever was chosen (GAME-028).
- Text size comes from `fitAll` and the `--duel-*` steps, never from per-screen font sizes.

## Hierarchy

Essential is visible, contextual appears when relevant, advanced is collapsed. Do not add a card, border or label that carries no information.

## Avoid

Decorative gradients and glows, glassmorphism, emoji as icons, cards inside cards, everything centred in boxes, an icon on every heading, identical visual weight for all controls, filler subtitles, version numbers in the header.

## Motion

Only for reveal, commit, scoring and victory; animate `transform` and `opacity`. Honour `prefers-reduced-motion`. Motion never delays input or favours a player. Progress that carries meaning (timer, hold) stays with reduced motion.

## Done when

Aligned to the grid at all target sizes, both themes pass WCAG 2.2 AA contrast, no layout shift on state changes.
