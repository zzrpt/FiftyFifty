# Decisions

These override `input/`.

| ID | Date | Decision | Reason |
|---|---|---|---|
| D-001 | 2027-01-01 | Vanilla ES modules, no build step. Supported on GitHub Pages and localhost; `file://` is not. Replaces input requirement TECH-006 (now PLT-002). | Simplest maintainable setup; modules do not load from `file://`. |
| D-002 | 2027-01-01 | No runtime dependencies. Dev-only test tools are allowed and never shipped. | Quality checks without affecting the app. |
| D-003 | 2027-01-01 | Shared keyboard: left WASD + Left Shift, right Arrows + Enter. Replaces A/S/D/F + Left Ctrl. | Ctrl collides with browser shortcuts and macOS Mission Control/Spaces. |
| D-004 | 2027-01-01 | Superseded by D-007. | |
| D-005 | 2027-01-01 | Spreadsheet import and template use CSV, not XLSX. | Reliable without libraries. |
| D-006 | 2027-01-01 | Playing may require a larger viewport than 320 CSS px; the values are set after prototype testing. Every unmet requirement shows an explanatory fallback. Losing one mid-match pauses the game without using the pause allowance. | Two players may not fit on very small screens, and users must know why. |
| D-007 | 2027-01-01 | Two windows/monitors moves to a later phase. Layouts are facing (touch) and side by side (touch or keyboard). | Product owner: keep v1 focused. |
| D-008 | 2027-01-01 | Keyboard answering with four answers uses a diamond: point, then confirm. 5–6 answers use a grid. | Equal effort for every answer and nothing to memorise. |
| D-009 | 2027-01-01 | Keyboard + mouse facing each other, mouse hold-to-commit and control swapping move to a later phase. The mouse does not answer in v1. | Awkward on an upright screen and unequal between players. |
| D-010 | 2027-01-01 | Pause and Leave take effect after the current round. An interruption voids the round and draws a new question (refines D-006). | Freezing a seen question gives free thinking time. |
| D-011 | 2027-01-01 | The Studio's main editor is a form; Markdown is a second view. "Admin" is renamed Studio. | Raw Markdown is hard to edit on a phone; there is no administrator role. |
| D-012 | 2027-01-01 | Fullscreen is requested on Start duel, not on the first interaction. | Less surprising. |
| D-013 | 2027-01-01 | Ready is needed only at match start, after a pause or interruption and in sudden death. | Keeps the match flowing. |
| D-014 | 2027-01-01 | Result time scales with explanation length. | Long explanations stay readable. |
| D-015 | 2027-01-01 | A committed choice is hidden until the result. | The opponent cannot copy it. |
| D-016 | 2027-01-01 | Sudden death ends in a tie after 3 undecided attempts. | Product owner. |
| D-017 | 2027-01-01 | Difficulty is 1, 2, 3 or Mixed. Default: Mixed for quizzes, 2 for Math Duel. | Three levels, plus random choice without hiding questions. |
| D-018 | 2027-01-01 | Questions and answers may each have text, an image, or both. | Supports flag-style questions in both directions. |
| D-019 | 2027-01-01 | The interface language follows the browser when a translation exists, otherwise English. An explicit choice always wins and is kept. | Product owner. |
| D-020 | 2027-01-01 | Numbers and operator symbols follow the interface language. | Hungarian uses a decimal comma, English a point. |
| D-021 | 2027-01-01 | Pause needs a 1 s hold on `Space`, `P` or the on-screen control. | Prevents accidental pauses. |
| D-022 | 2027-01-01 | Every result has a countdown that one player cannot stop. Manual result time and the in-round Details section are removed; details are in a review after the match. | Product owner: the match must flow. |
| D-023 | 2027-01-01 | Phones play Facing only. Side by side touch needs a tablet-sized area. | A landscape phone is too short for two panels, and iPhone offers no element fullscreen or dependable orientation lock. |
| D-024 | 2027-01-01 | Images: PNG, JPEG, WebP, AVIF and SVG. HEIC is converted where the browser can decode it. Replaces the SVG ban. | SVG suits flags and is safe when shown as an image; HEIC does not display in most browsers. |
