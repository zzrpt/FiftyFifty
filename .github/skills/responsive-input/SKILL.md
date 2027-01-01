---
name: responsive-input
description: Device-specific layout design and touch, keyboard and mouse interaction. Use when designing or changing any screen, game layout, control or input handling.
---

# Responsive design and input

## Design per posture, not per width

Before building a screen, state how people physically use it:

| Posture | Consider |
|---|---|
| Phone, one user | Thumb reach, primary action at the bottom |
| Phone flat, two facing players | Mirrored halves, no shared control favours one side, palms and system edge gestures |
| Tablet, facing or side by side | Reach distance, both orientations |
| Desktop, shared keyboard | Two people in front of one keyboard, viewing distance, no scrolling |

Supported setups and key behaviour are defined in `docs/requirements/03-layouts-input.md`.

- Container queries for components, media queries for page composition. Use `dvh`/`svh` and safe-area insets.
- The duel never scrolls. Fit is decided by width *and* height; if unplayable, follow the `device-support` skill instead of clipping. Minimums are in `src/app/features.js`; after a change to a duel screen, `tests/ui/arena.spec.js` must still pass at exactly those sizes.
- Browsing and admin work from 320 px wide; play may need more. Test portrait, landscape and short landscape.

## Input

- Use the adapters in `src/input/`: `keyboard` (match keys), `taps` (answering), `hold` (Ready, pause), `pointers` (tracking). Views turn them into intents.
- Never rely on `click` for a panel button in a match: browsers send none while another finger is down.
- Use Pointer Events and `touch-action`. Support simultaneous pointers; track each `pointerId`.
- Never rely on hover.
- Suppress long-press menu, selection and double-tap zoom in the duel only. Keep page zoom elsewhere.
- Shared keyboard: left WASD + Left Shift, right Arrows + Enter. Match `event.code`, ignore `event.repeat`, `preventDefault` only for mapped keys during play.
- Prevent a second activation from the native Enter/Space click on a focused button.
- Gameplay never uses Ctrl, Alt or Meta.
- Clear held state on `blur`, `visibilitychange` and `pointercancel`.
- Outside the duel, full keyboard operation with logical order, `Esc` to close and focus restored.
- Each player's highlight is separate state, not DOM focus. No number or letter shortcuts for answers (D-003, D-008).
- Match keys are ignored while a panel is open.
