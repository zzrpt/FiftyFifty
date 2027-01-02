# Decisions

Entries refine the [requirements](requirements/README.md); references to `input/` are historical.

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
| D-021 | 2027-01-01 | Superseded by D-037. Pause needs a 1 s hold on `Space`, `P` or the on-screen control. | Prevents accidental pauses. |
| D-022 | 2027-01-01 | Every result has a countdown that one player cannot stop. Manual result time and the in-round Details section are removed; details are in a review after the match. | Product owner: the match must flow. |
| D-023 | 2027-01-01 | Phones play Facing only. Side by side touch needs a tablet-sized area. | A landscape phone is too short for two panels, and iPhone offers no element fullscreen or dependable orientation lock. |
| D-024 | 2027-01-01 | Images: PNG, JPEG, WebP, AVIF and SVG. HEIC is converted where the browser can decode it. Replaces the SVG ban. | SVG suits flags and is safe when shown as an image; HEIC does not display in most browsers. |
| D-025 | 2027-01-01 | Every release is published to GitHub Pages by an Actions workflow that tests and uploads only the app files, with no build step. | Real-device testing from the start; documentation stays off the site. |
| D-026 | 2027-01-01 | The mascot is used on pause, final, empty and fallback screens (UX-017). Five static SVG poses are drawn from the character sheet (`docs/design/mascot/`). Animation is decided later; a sleeping trial is kept. | Character without distracting from a live question. |
| D-027 | 2027-01-01 | Sounds are generated with Web Audio; no audio files. | Small, offline and free of licensing. |
| D-028 | 2027-01-01 | The mascot art of D-026 is temporary and will be replaced; it now lives in `assets/mascot/`. It and its replacement must read in light and dark themes and blend with the interface (UX-018). | Product owner: a placeholder must not set the final character, nor clash with the UI. |
| D-029 | 2027-01-01 | Superseded by D-032, except that there is no streak indicator. Visual direction "tactile and calm": raised controls with a solid edge, panels tinted in the player's colour, large timer and scores. No streak indicator. The final look is approved at the 0.2 gate. | Product owner: playful without noise. |
| D-030 | 2027-01-01 | Minimum playable area in CSS px, *provisional until device tests*: Facing 360 × 620, Side by side touch 900 × 560, Side by side keyboard 800 × 520. | Measured: every screen with the longest recommended texts fits there in English, Hungarian and the pseudo-language. |
| D-031 | 2027-01-01 | Questions stay at 16 px or more. As the last step, answers may go down to 14 px. If a question still does not fit, the app says so instead of clipping it. | Otherwise long answers would rule out most phones. |
| D-032 | 2027-01-01 | Visual direction "Two Halves": the screen is one whole that two players share, in amber and violet after the product owner's logo. The duel is redesigned first, the other screens after its approval. Sound stays in release 0.5; duel motion moves forward to 0.2. | Product owner: the first look was generic and felt like an application. Chosen from three [live directions](design/directions/index.html). |
| D-033 | 2027-01-01 | One creature, half per player, is the character of the match and carries the clock. Each half is a full circle behind a fixed mask. It may squash, stretch and slide, never rotate. The temporary mascot (D-028) remains only on empty and fallback screens until they are redesigned. | Product owner: rotating showed the sharp cut edge, which was off-putting. |
| D-034 | 2027-01-01 | Self-hosted fonts Unbounded and Rubik (SIL OFL, about 102 KB, both with Hungarian letters). | Type carries much of the game's character. |
| D-035 | 2027-01-01 | The product owner's logo replaces the placeholder brand mark. The source files stay in the ignored `input/`; the app uses the converted [`logo.js`](../src/ui/components/logo.js) and favicon. | Product owner. |
| D-036 | 2027-01-01 | Answers of up to 4 characters are shown as large figures. Five or six of them form rows of three for touch; the keyboard grid keeps two columns (INP-012). | Math answers such as 1, 2 and 5 looked lost in text tiles. |
| D-037 | 2027-01-01 | Pause is one tap or one press of `Space` or `P`, without a hold. A second tap takes it back before the round ends. | Product owner: the hold looked and worked oddly. It takes effect after the round and can be undone, so an accidental tap does little harm. |
| D-038 | 2027-01-01 | One hierarchy per panel: score with the round in small type, time next to the creature, then the content. Display type only for score, verdict, names and figures; explanations and guides use regular weight. The result is one centred card, and its countdown fills the Continue button. Lab controls are in the lab, not in the match. | Product owner: too much bold text made the screens hard to overview. |
| D-039 | 2027-01-01 | Text warning limits lowered: question 120 characters (was 180), answer 50 (was 60). Recommended question length 100 (was 120). Explanation unchanged. | Measured in the pseudo-language at the minimum sizes: 130-character questions no longer fit Facing on a phone. Chosen by the product owner over keeping the limit and skipping such questions. |
| D-040 | 2027-01-01 | Product owner approved the current Two Halves duel direction. Release 0.3 may start. | The existing 0.2 design gate is passed; real-device testing remains pending. |
| D-041 | 2027-01-01 | Pause is a 500 ms hold on the shared control or Space. It takes effect immediately and drops the unresolved round, consuming one shared pause, then resumes at the next round. | Product owner requested a consistent hold-to-pause that simply skips ongoing play. |
| D-042 | 2027-01-01 | Leaving a match uses the app sheet, not a browser confirmation. It keeps fullscreen. The last round's result has no countdown and moves to the final screen only after both players continue. | Product owner requested a consistent app-style leave flow and no countdown after the final answer. |
| D-043 | 2027-01-01 | The application shell and launch surfaces use the Two Halves visual language: shared duel tokens, Unbounded/Rubik, amber/violet fields, pebble controls and raised states. | Gameplay UI and browsing/UI screens must feel like one product rather than separate application styles. |
| D-044 | 2027-01-01 | The split amber/violet shell background is not used outside match play. Application screens keep the neutral app background while sharing the duel fonts, palette accents, pebble shapes and raised controls. | A split represents two active players, which is misleading on catalog, settings and lab screens. |
| D-045 | 2027-01-01 | A match starts with 3 shared pauses. | Product owner requested a three-pause default instead of one. |
| D-046 | 2027-01-01 | The quicker of two correct answers always earns the First point; only equal response times earn none. Replaces the 200 ms margin. Sudden death keeps its 200 ms window (GAME-093, GAME-094) until decided otherwise. | Product owner: the quicker player did not get the extra point. |
| D-047 | 2027-01-01 | The app can be installed from the Home Screen (manifest and icons), brought forward from offline work. Touch browsers without fullscreen show how on the launch screen. | iPhone does not let a web page go full screen (PLT-024, UX-023). |
| D-048 | 2027-01-01 | In sudden death the quicker of two correct answers wins by any lead; only equal times repeat the question. Replaces the 200 ms window (ends the exception in D-046). | Product owner: same rule as the First point. |
| D-049 | 2027-01-01 | The open 0.3 gaps are built within 0.4. SVG stylesheets and inline styles stay unsupported. | Most gaps belong to launch and settings work; styled SVG adds little. |
| D-050 | 2027-01-01 | Pause stays as D-041 in 0.4: a hold that drops the unresolved round. GAME-060, INP-027, AC-12 and AC-51 follow it. | The older requirement text described pausing after the round. |
| D-051 | 2027-01-01 | Answers are timed with `performance.now()` when the input is handled, not with `event.timeStamp`. The point rules stay: one each for Correct, Fast and First. | Safari's event timestamps can fall behind after the computer sleeps. Both players then got Fast and neither First. |
| D-052 | 2027-01-01 | Feel (motion, sound, mascot) is built after Studio: exchange, and releases are renumbered: 0.5 Catalog, 0.6 Math Duel, 0.7 Offline and install, 0.8 Studio: create, 0.9 Studio: exchange, 0.10 Feel. Entries before this one use the old numbers. | Product owner's change to the implementation plan. |
| D-053 | 2027-01-02 | Start 0.5 Catalog now, without silently closing the earlier hosted-publishing, device or tag gates. Math and Studio entries identify their planned availability; their functionality stays in 0.6 and 0.8. | Product owner: "Proceed with 0.5." Keep the implementation bounded and honest about remaining sign-offs. |

## Implementation clarification

D-048 still has no tolerance margin: browser-co-timed sudden-death commits are settled together at the next animation frame so equal reported response times can repeat; any nonzero lead wins. This does not wait for the opponent's full deadline or compensate for hardware/input latency. Timing remains D-051. No gameplay rule was changed in the pre-0.5 closure.
