# Layouts and input

## Play setups

| Setup | Physical situation | Layout | Input |
|---|---|---|---|
| Facing | Device lies flat, players at opposite edges | Top and bottom halves, top rotated 180° | Touch |
| Side by side, touch | Tablet held landscape between two players | Left and right halves | Touch |
| Side by side, keyboard | Two people at one desktop or laptop keyboard | Left and right halves | Keyboard |

| ID | P | Requirement |
|---|---|---|
| LAY-001 | M | The default is Facing on touch-first devices and Side by side keyboard otherwise. It can be changed in the launch panel's Display section; the choice is remembered. |
| LAY-002 | M | Keyboard presence cannot be detected reliably, so the keyboard setup can be chosen on any device. |
| LAY-003 | M | A setup that cannot work here is shown as unavailable with the reason. |
| LAY-004 | M | Both panels are the same size, with the same structure, type size and answer target sizes. |
| LAY-005 | M | The match screen never scrolls. Questions and answers are never clipped or truncated. |
| LAY-006 | M | Fit is decided from the available width and height and the actual question. Type steps down to the readable minimum (16 CSS px for questions, 14 for answers, *initial*, D-031), then answers rearrange (grid or single column for touch). |
| LAY-007 | M | Below the minimum playable size, a fallback says why, what to do and what still works, already before Start. Browsing and Studio work from 320 CSS px width; the playable minimum is 360 × 620 px for Facing, 900 × 560 px for Side by side touch and 800 × 480 px for Side by side keyboard (*initial*, D-030). |
| LAY-008 | S | In a match, the screen orientation is locked where the browser allows it. Elsewhere a tilted or flat phone must not break or restart the layout; if auto-rotation occurs, each player keeps their own side. |
| LAY-009 | M | Layouts respect safe areas, browser toolbars and short landscape screens. |
| LAY-010 | M | Shared controls in facing play (pause, round, timer) are mirrored or neutral, so neither player is favoured. |
| LAY-011 | M | Answer images are shown whole, never cropped or stretched, in equal-sized boxes. The minimum playable size also covers image questions and answers. |
| LAY-012 | M | Catalog, launch panel, settings and Studio are designed portrait-first on phones and never scroll the page horizontally. On very large screens content width is limited. |
| LAY-013 | M | Each feature declares its size, input and browser needs in one shared place, which drives every fallback. |
| LAY-014 | M | Side by side touch is offered only where the available area fits two full panels. The thresholds come from the prototype and are set so that phones get Facing only. Device names are never used. |
| LAY-015 | M | Facing on a phone is designed for portrait. A phone held landscape is asked to rotate before the match; during a match LAY-008 applies. Playing never depends on fullscreen or orientation lock. |

## All input

| ID | P | Requirement |
|---|---|---|
| INP-006 | M | Held keys and touches are cleared on focus loss, hiding the app and pointer cancellation. |
| INP-007 | M | Nothing depends on hover. |

## Touch

| ID | P | Requirement |
|---|---|---|
| INP-001 | M | A tap commits the answer on release inside the same button. Sliding off before release cancels. |
| INP-002 | M | Both players can touch at the same time; each touch is tracked separately and never affects the other panel. |
| INP-003 | M | Pressed feedback appears at once on touch-down. |
| INP-004 | M | During a match, scrolling, zooming, text selection, long-press menus and pull-to-refresh are suppressed. Page zoom stays available elsewhere. |
| INP-005 | M | Targets are at least 44 CSS px, with gaps that prevent accidental neighbouring taps, and are kept clear of system edge gestures. |

## Keyboard play

| Action | Left player | Right player |
|---|---|---|
| Directions | `W` `A` `S` `D` | Arrow keys |
| Commit, and hold for Ready | Left Shift | Enter or numpad Enter |
| Pause request | Hold `Space` or `P` for 1 s (either player) | |

### Four answers: diamond

```
          [ top ]              W / ↑
[ left ]           [ right ]   A / ←    D / →
         [ bottom ]            S / ↓
```

| ID | P | Requirement |
|---|---|---|
| INP-010 | M | With four answers, each panel places them in a diamond. A direction key highlights the answer in that direction from any state, and Commit locks it. Every answer costs one direction and one commit. |
| INP-011 | M | All four diamond targets are the same size. |

### Five or six answers: grid

| ID | P | Requirement |
|---|---|---|
| INP-012 | M | Answers form a 2-column grid. With no highlight, the first key enters from the opposite side: Up → bottom-right, Down → top-left, Left → top-right, Right → top-left. |
| INP-013 | M | Later keys move to the neighbouring answer and wrap at the edges. A missing cell resolves to the nearest answer in that row or column, never to nothing. |
| INP-014 | M | The launch panel notes that 4 answers give equal effort and 5–6 do not. |

### All keyboard play

| ID | P | Requirement |
|---|---|---|
| INP-020 | M | Nothing is highlighted when a question appears. Highlight never commits. |
| INP-021 | M | Commit with no highlight does nothing except show a short hint in that panel. |
| INP-022 | M | Each player's highlight and lock are independent state, not browser focus. Both can act simultaneously. |
| INP-023 | M | Keys are matched by physical position, auto-repeat is ignored, and browser defaults are prevented only for mapped keys during a match. A mapped key never also activates a focused button. Verified on Windows and macOS. |
| INP-024 | M | The left and right Shift keys are distinguished. Gameplay never uses Ctrl, Alt or Meta. |
| INP-025 | M | Key labels follow the user's keyboard layout where the browser can report it, and otherwise show US labels. |
| INP-026 | M | On result screens, Commit continues. Direction keys do nothing. |
| INP-027 | M | The 1 s pause hold applies to `Space`, `P` and the on-screen control alike (GAME-060). `Esc` is left to the browser. |
| INP-028 | S | The Ready screen lights up each key as it is pressed, so players can test their keys together. |

## Mouse

| ID | P | Requirement |
|---|---|---|
| INP-030 | M | The mouse operates menus, Studio and neutral match controls (pause, leave). It does not answer in a two-player match, as there is only one pointer. |

## Control guide

| ID | P | Requirement |
|---|---|---|
| INP-040 | M | The first time a setup is used, Ready shows a short visual guide to its controls. Later it shows a compact reminder that can be expanded. |
| INP-041 | M | The guide is part of Ready, not an extra screen to dismiss. |
| INP-042 | M | If input is lost or unsupported, the app says so; input is never silently dropped. |
