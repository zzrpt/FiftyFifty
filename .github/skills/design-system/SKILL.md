---
name: design-system
description: Visual design framework, tokens, components, states, motion and anti-"AI slop" rules. Use for any CSS, component, screen or mockup work.
---

# Design system

It is a game, not an application (D-032). One idea explains every screen: two halves of one whole. Reading stays calm; countdown, lock, verdict and victory are played up.

## Tokens

- All colour, type, space, radius, elevation, z-index and motion values come from CSS custom properties in `src/ui/styles/tokens.css`, the only source of truth. No raw values in components; media and container query limits are the exception, because CSS cannot read properties there. Interaction timings live in `src/core/timing.js`.
- Two layers: primitives, then semantic roles (`--color-surface`, `--color-action`, `--color-correct`). Themes only remap roles.
- A new colour role uses `light-dark(var(--a), var(--b))` and gets its pairs in `tests/core/contrast.test.js`.
- Spacing: 4/8 px scale. Type: a small fluid scale with `clamp()` in `rem`. Question text is at least 16 px.
- Fonts: Unbounded and Rubik in the match (D-034), system fonts elsewhere. Another font needs a recorded decision. Measure text only after the fonts have loaded.

## Components

- Define every relevant state before building: default, hover, focus-visible, pressed, selected, highlighted, locked, disabled, loading, correct, incorrect. Show each in the lab.
- Look first in `src/ui/components/`: `button`, `hold-button`, `answer`, `timer`, `keypad`, `player-badge` (and score chip), `creature`, `logo`, `segmented`, `sheet`, `fallback`, `mascot`, `icon`.
- Controls in one row share one height. Touch targets are at least 44 px.
- One primary action per view.
- One inline SVG icon set with a single stroke weight.
- Both players are visually equal. Colour never carries meaning alone; add icon, text or shape.

## Two Halves

- Player 1 is amber with an orange half, player 2 is violet. Each fills its half edge to edge: no cards, no borders around panels. Text and solid shapes are `--color-duel-text` and `--color-duel-solid`. A player's colour never means right or wrong.
- Tiles and buttons are thick, soft shapes (`--radius-pebble-*`, `--edge-duel`). A press goes down at once with a squash; only the release springs. Flat means it cannot be pressed.
- One thing per panel is loud (D-038). Display type (`--font-display`) is for score, verdict, names and short figures; guides, explanations, time and round use regular weight. Questions and answers use `--font-game`.
- The creature (`components/creature.js`) is the clock and the emotion. Add a mood there, never a second character. Its halves are masked at the border: squash, stretch and slide are fine, rotation is not. When one half moves alone, change only its depth, never its width along the border, or the cut shows.
- Before adding an effect, ask what it says. Strong effects only for countdown, verdict and win.
- The app shell and lab still use the older neutral style until they are redesigned.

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

For reveal, countdown, press, commit, scoring and victory; animate `transform` and `opacity`, with the `--spring` and `--boing` easings. The reveal ends within `REVEAL_MS`, before input opens. Honour `prefers-reduced-motion`. Motion never delays input or favours a player. Progress that carries meaning (timer, hold) stays with reduced motion.

## Done when

Aligned to the grid at all target sizes, both themes pass WCAG 2.2 AA contrast, no layout shift on state changes.
