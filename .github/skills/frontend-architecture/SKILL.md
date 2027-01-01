---
name: frontend-architecture
description: Folder structure, module boundaries, state management and testing rules. Use when adding files or features, refactoring, or writing tests.
---

# Frontend architecture

## Structure

Create folders only when they get their first file.

```
index.html  sw.js  manifest.webmanifest
src/
  app/        bootstrap, router, service wiring
  core/       pure logic: game, scoring, timing, math, content (parse/validate)
  platform/   storage, sync, audio, fullscreen, files
  input/      keyboard, taps, hold and pointer adapters emitting intents
  i18n/       runtime and locale dictionaries
  ui/
    components/
    views/    one folder per screen
    styles/   tokens, base, layout
assets/  quizzes/  tests/  docs/
```

## Dependency direction

`ui` → `core`. `input` emits intents. `app` wires everything. `core` imports nothing from `ui`, `platform` or the DOM, and receives clock and randomness as parameters.

## Rules

- One explicit game state machine. Views render state and dispatch intents; they hold no rules.
- Until release 0.3, `views/arena/demo.js` stands in for that machine. Replace it; do not grow rules in it.
- One player-panel component, instantiated twice. Layout modes change composition, not components.
- A future computer opponent or second window is just another source of player intents. Do not assume a player is human or local to this window.
- Native ES modules, named exports, no global state, no circular imports.
- One component = one JS module plus its CSS. Extract a shared abstraction at the second real use, not before.
- Every listener and timer is released when its view unmounts.
- Documented types via JSDoc on public `core` functions.

## Testing

- `core`: `node --test`, no dependencies. Cover boundaries (equal response times, fast threshold, rounding, parser errors).
- UI: Playwright (dev-only) for key flows across viewports and input types.
- Fix the cause; do not special-case tests.
