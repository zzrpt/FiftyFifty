# Experience

## Navigation

Two destinations, **Play** and **Studio**, plus a Settings sheet (interface language, theme, sound, fullscreen, help, about).

| ID | P | Requirement |
|---|---|---|
| SCR-001 | M | Play and Studio are reachable from every non-match screen. The match screen has no navigation. |
| SCR-002 | M | Browser Back and Forward behave as expected: a panel closes first, then the screen changes. |
| SCR-003 | M | Returning from a screen keeps the catalog's filters, search and scroll position. |
| SCR-004 | M | No step forces choices that have defaults. There is no separate name or orientation screen. |

## Screens

### Catalog (Play)

| ID | P | Requirement |
|---|---|---|
| SCR-010 | M | Shows Math Duel first, then built-in and user quizzes, and an Import or create entry. |
| SCR-011 | M | A card shows title, short description, category, question count (or "Dynamic"), content language, cover image or category icon, and marks user quizzes. |
| SCR-012 | M | Titles clamp at 3 lines and descriptions at 2. The full text is on the launch panel. |
| SCR-013 | M | Search covers title and description and ignores case and accents. |
| SCR-014 | M | Category and content-language filters. The category picker is searchable and scales to dozens. Content is never hidden because of the interface language. |
| SCR-015 | M | Empty results explain why and offer to clear filters. |
| SCR-016 | M | Cards sit on a strict grid with identical padding, size, gaps, image area and metadata positions: one column of compact rows on phones, more columns as space allows. |
| SCR-017 | S | Recently played quizzes are easy to reach. |

### Launch panel

A sheet on phones and a dialog on larger screens, opened over the catalog.

| ID | P | Requirement |
|---|---|---|
| SCR-020 | M | Always visible: title, difficulty, rounds and Start duel, with the quiz's description, category, question count and language as secondary detail. Start is reachable without scrolling, at the bottom on phones. |
| SCR-021 | M | Collapsed sections: Rules (time, answers, pauses, result time, explanations, fast limit), Players (names), Display and sound (play setup, theme, fullscreen, sound). |
| SCR-022 | M | Each collapsed section summarises values that differ from the default. Display and sound always shows the current play setup. |
| SCR-023 | M | Math Duel adds toggles for arithmetic and conversions, and time per question. |

### Match screens

| Screen | Essential | Contextual |
|---|---|---|
| Ready | One hold control per player | Control guide, names, rotate hint |
| Question | Question, answers, time left | Score, round, pause, "Answer locked" |
| Result | Outcome, points, total, correct answer, countdown to next | Explanation |
| Pause | Hold to resume | Scores, round, pauses left, reason, Leave |
| Sudden death | As Question, clearly marked | One-line rule, tie notice |
| Final | Winner or tie, scores, Rematch | Quiz name, rounds, message, statistics, review |

| ID | P | Requirement |
|---|---|---|
| SCR-030 | M | The question and answers dominate the match screen; all other elements are visibly secondary. |
| SCR-031 | M | Time left is readable at a glance as a shrinking indicator plus seconds, with a clear change in the last 3 seconds. |
| SCR-032 | M | Player identifiers stay compact during play and are prominent only where they matter, as on the final result. |

## Visual design

| ID | P | Requirement |
|---|---|---|
| UX-001 | M | A game, not an application: playful, bold and tactile, with one idea behind everything (two halves of one whole, D-032). Flat colour and solid shapes; no decorative glows or gradients and no generic AI-generated styling. Reading a question stays calm. |
| UX-002 | M | Light and dark themes for every screen. The system setting is the default; the user's choice is remembered. |
| UX-003 | M | All styling comes from shared design tokens and reusable components. Spacing follows an 8 px scale with 4 px steps. |
| UX-004 | M | A brand mark, one primary action colour, distinct semantic colours, and a consistent identity (label and shape) for each player that cannot be confused with correct or incorrect. |
| UX-005 | M | Every control has designed default, hover, focus, pressed, selected, disabled and, where relevant, loading, locked, correct and incorrect states. |
| UX-006 | M | Nothing shifts when state changes. |
| UX-007 | M | The match uses two self-hosted open-licensed fonts, Unbounded for display and figures and Rubik for reading (D-034); other screens use system fonts until they are redesigned. One local icon set. No emoji as icons. |
| UX-008 | M | Each view has one primary action. Essential content is visible, contextual appears when relevant, advanced is collapsed. |
| UX-009 | M | Icon-only buttons are used only for universally understood symbols and have accessible names. |

## Motion and feedback

| ID | P | Requirement |
|---|---|---|
| UX-010 | M | Motion is used for reveal, countdown, press, commit, scoring, transitions and victory. It animates only transform and opacity (the clock ring is the one exception), runs at 60 fps and never delays input. |
| UX-011 | M | The reveal is one short pop, identical for both players. It takes at most 300 ms and completes before the clock starts and input opens. |
| UX-012 | M | With reduced motion, movement is replaced by simple fades or none. |
| UX-013 | M | Sound cues for countdown, reveal, lock, result, sudden death and victory, created locally. No music. Lock cues do not identify the player's choice. |
| UX-014 | M | Every state is understandable without sound. A blocked or failed audio start never blocks the game. |
| UX-015 | S | Short vibration on commit and result where supported, with a setting. |
| UX-016 | M | The screen stays awake during a match where supported. |
| UX-017 | S | The FiftyFifty creature is present in the whole match: half of it belongs to each player, and the clock runs around it (D-033). On a live question it only blinks, looks where a keyboard player points, looks tense in the last 3 seconds and covers its eyes once its player has locked. It is never the only carrier of information and never mocks a player. Its halves never rotate and never show their cut edge. |
| UX-018 | M | All artwork, the mascot included, reads clearly in both themes and blends with the interface: transparent background, no baked-in panel or halo, and a palette that sits well with the design tokens. |

## Fullscreen

| ID | P | Requirement |
|---|---|---|
| UX-020 | M | Start duel requests fullscreen (setting, on by default). A toggle is also available in Settings. Nothing else requests it automatically. |
| UX-021 | M | The app never leaves fullscreen when moving between its screens. |
| UX-022 | M | If the user leaves fullscreen, a discreet way back is offered. It never covers a live question. |
| UX-023 | M | Where fullscreen is unavailable, the app uses the full viewport and everything still works. |

## Accessibility

| ID | P | Requirement |
|---|---|---|
| UX-030 | M | Catalog, launch panel, settings, results and Studio meet WCAG 2.2 AA: keyboard operation, visible focus, names and roles, contrast, 200% text size, reflow. `Esc` closes overlays and focus returns to where it was. |
| UX-031 | M | Colour is never the only signal. Every screen, including the match, meets AA contrast in both themes. |
| UX-032 | M | Question time is adjustable up to 60 s. |
| UX-033 | M | A live timed duel is designed for two sighted players. Screen-reader duel play is not a v1 goal, and help says so. |

## Languages

| ID | P | Requirement |
|---|---|---|
| L10N-001 | M | Interface in English and Hungarian. The first of the browser's preferred languages that has a translation is selected automatically; with no match, English. Both players share it. |
| L10N-006 | M | The user can always choose the language. An explicit choice overrides automatic selection and survives reloads, updates and resetting other settings. |
| L10N-002 | M | Quiz content stays in its own language and is never translated automatically. Each is marked with its language for assistive technology and hyphenation. |
| L10N-003 | M | All interface text comes from dictionaries, with placeholders, plural rules and locale number formats. |
| L10N-004 | M | Layouts hold text about 40% longer than English, and short labels twice as long, without clipping. |
| L10N-005 | M | Adding a language needs only a new dictionary. |
