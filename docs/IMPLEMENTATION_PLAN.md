# Implementation plan

How [requirements 2.0](requirements/README.md) get built, as releases that can each be tried on a real device. Decisions are in [DECISIONS.md](DECISIONS.md), open points in [TODO.md](TODO.md), the current position in [STATUS.md](STATUS.md).

## Releases

| Release | Name | You can try | Status |
|---|---|---|---|
| 0.1 | Foundation and UI lab | Published site, themes, languages, components, input tester | Published; to try on devices |
| 0.2 | Arena prototype | All duel layouts with sample questions | Look approved; device tests pending |
| 0.3 | First duel | A complete match with built-in quizzes | Published; open gaps moved into 0.4 (D-049) |
| 0.4 | Full match rules | Pause, leave, sudden death, review, all settings | Baseline published; owner tested; acceptance gaps and container CI blocker remain |
| 0.5 | Catalog | Finding and launching quizzes, full content | |
| 0.6 | Math Duel | Generated arithmetic and conversions | |
| 0.7 | Offline and install | Play without network, updates, installed app | |
| 0.8 | Studio: create | Write, check, save and back up quizzes | |
| 0.9 | Studio: exchange | Markdown view, CSV, AI prompt, categories | |
| 0.10 | Feel | Motion, sound, mascot | |
| 1.0 | Quality release | Audited, measured, documented v1 | |

## Rules for every release

**Order of work:** interface first with sample data, review, then logic, then wiring.

**Load only the skills the step needs:**

| Skill | Releases |
|---|---|
| `static-web-platform` | 0.1, 0.3, 0.7, 0.8, 0.9, 0.10 |
| `frontend-architecture` | all |
| `design-system` | every visual step |
| `responsive-input` | 0.1–0.5, 0.8 |
| `i18n-layout` | every step with text |
| `device-support` | 0.1, 0.2, 0.3, 0.8 |

**Done when:**

1. The listed requirements work and their acceptance scenarios (`AC`) pass.
2. `core` tests and key UI flows pass; no missing or unused translation keys.
3. Touch, keyboard and mouse, English, Hungarian and pseudo-locale, light and dark are checked.
4. The `ux-auditor` agent has run once and its real defects are fixed.
5. No fallback is missing for a new size, input or browser need.
6. Earlier releases still work.
7. The product owner has tried it on their own devices.
8. It is published, tagged `vX.Y.Z`, and logged below.

## Architecture

### Layout

```
index.html  sw.js  manifest.webmanifest  .nojekyll
src/
  app/        bootstrap, hash router, wiring, capability registry
  core/       pure logic: game/  scoring  timing  math/  content/
  platform/   storage  audio  fullscreen  wake-lock  files  zip
  input/      pointer, keyboard, hold  → intents
  i18n/       runtime, en, hu, pseudo
  ui/
    styles/      tokens, base, layout, motion
    components/  one JS module plus CSS each
    views/       catalog, launch, match, studio, settings, lab
assets/       icons/  mascot/
quizzes/      index.json, <id>/quiz.md, <id>/images/
tests/        core/ (node --test)  ui/ (Playwright, dev only)
.github/workflows/  test and publish
```

Folders appear with their first file.

### Dependencies

`app` wires everything. `ui` reads `core`; `input` emits intents; `platform` wraps browser APIs. `core` imports none of them and gets the clock and randomness as parameters.

### Match engine

```
intent {player, type, answerId?, at}  →  engine (state, intent, clock, random)  →  new state  →  views

ready → countdown → question → result → question … → final
          result or question → suddenReady → countdown → question
          any unresolved round → paused → ready
```

- One explicit state machine holds all rules. Views only render state and send intents.
- Timers are deadlines on a monotonic clock. Input is timed with the same clock when the app handles it (D-051).
- Both panels are one component, rendered in the same frame.
- Touch, keyboard and any future computer player or second window only produce intents (PRD-010).

### Content and storage

One parser and validator serve built-ins, imports and the editor. Built-ins are plain files; user quizzes and images are in IndexedDB, preferences in `localStorage`, all prefixed `fiftyfifty:` and versioned.

### Motion, sound and mascot

- **Motion:** duration and easing tokens, CSS and the Web Animations API, `transform` and `opacity` only, one reduced-motion switch.
- **Sound:** `platform/audio` generates cues with Web Audio; no audio files.
- **Mascot:** one component with named poses, so artwork can be swapped without touching screens. The artwork in [`assets/mascot/`](../assets/mascot/) is **temporary and will be replaced** (D-028). It, and any replacement, must read in light and dark themes and blend with the interface (UX-018). [Preview](design/mascot/preview.html).

| Pose | Used on |
|---|---|
| `hello` | Empty catalog and Studio, first visit |
| `sleep` | Pause screen |
| `celebrate` | Final result, winner or tie |
| `sad` | Final result, other player, with a kind message |
| `thinking` | Fallback and unavailable screens |

Never on a live question or round result.

### Publishing

A GitHub Actions workflow runs the tests and publishes only the app files (`index.html`, `sw.js`, manifest, `.nojekyll`, `src/`, `assets/`, `quizzes/`). There is no build step. `docs/` and `tests/` are not part of the site.

## Releases in detail

### 0.1 Foundation and UI lab

- Project skeleton, local server, tests, publish workflow, short README.
- Design tokens, both themes, typography, icons, core components with all states.
- English, Hungarian and pseudo-locale; Settings sheet (language, theme).
- Navigation shell, fallback component and capability registry.
- **UI lab** (`#/lab`, published, linked from About): components, text-length stress, input tester (keys, multi-touch), viewport and capability readout, Service Worker install and update trial.

Requirements: PLT-001, 002, 003, 005, 010–012, 032, 050, 051, 053; L10N-001, 003–006; UX-001–007, 009; LAY-003, 009, 013; SCR-001, 002.
Acceptance: AC-50 (online), 54–56.
Settles: O-007 (keyboard hardware), Service Worker part of O-009.

### 0.2 Arena prototype

- Wireframes and navigation map in `docs/design/`.
- Facing, side by side touch and side by side keyboard; diamond and grid; text and image questions with long content.
- Ready, question, result, pause and final screens as clickable states, no rules yet.
- Real-device session on phone, tablet and desktop.

Requirements: LAY-004–007, 010–012, 014, 015; SCR-030–032; UX-008.
Settles: O-003 (minimum sizes), text thresholds and Ready hold (O-009). Values go into requirements and DECISIONS.
**Gate:** the product owner approves the look before 0.3.

### 0.3 First duel

- Markdown parser and validator, including images.
- State machine, scoring, Ready, countdown, question, result, final, rematch.
- Touch, keyboard and control guide; fullscreen; basic launch panel.
- Two built-in quizzes, one with images.

Requirements: CNT-001–003, 010–018, 020–022, 024, 053; GAME-010, 012–014, 020–030, 040–043, 050, 051, 053, 054, 056, 057, 059, 080, 081; LAY-001, 002; INP-001–007, 010–014, 020–026, 030, 040–042; LAY-008; SCR-004, 020; UX-016, 020–023; L10N-002; PLT-040, 041.
Acceptance: AC-01–09, 11, 18, 22–31, 33–37, 52, 59, 60, 62.

### 0.4 Full match rules

Order (D-049), including the gaps left from 0.3:

1. Launch panel with all match settings and player names. **Built and published.**
2. Interruptions and leaving, with the fullscreen way back, wake lock and orientation lock. **Demonstrated interruption, pause and delayed-leave gaps fixed locally.**
3. Sudden death (D-048). **Equal-time input, any lead, oldest-question reuse, interruption, deferred pause and third undecided attempt covered locally.**
4. Round review and statistics. **Full content and persistent unseen-question preference complete locally.**

Then the remaining 0.3 and 0.4 acceptance scenarios and parser validation.

January 2 closure: 34 core tests and 72 UI runs pass locally; parser validation and GAME-011 now implemented. The owner reports completing tests, without specifying a full device/browser matrix. Application commit `77e1d94` remains published. The container Git ownership fix is ready; sync and verify one hosted run, then finish the review/tag gate before 0.5. Broader browser/device certification and final mascot work are not added to this pass.

- Shared pause, leave, interruptions, sudden death, round review and statistics.
- All match settings with summaries, player names, persistence of settings.

Requirements: GAME-001–004, 011, 058, 060–063, 070–073, 082, 083, 090–097; INP-027, 028; SCR-021, 022; UX-032.
Acceptance: AC-10, 12–17, 19–21, 51, 57, 58, 61.

### 0.5 Catalog

- Cards, search, searchable category and language filters, recent quizzes, returning to the same place. **Implemented locally.**
- All four built-in quizzes, at least 30 questions each and ten per difficulty. **Implemented and structurally validated; product owner fact/difficulty review still required.**

Started with the owner's go-ahead (D-053), without declaring the earlier hosted/device/tag gates complete. Math is explicitly marked as coming in 0.6; Import/Create leads to the Studio placeholder for 0.8. No generator/import/editor work is included here.

Verification: 37 core tests and 74 configured UI runs; one bounded UX audit, with enlarged-phone text and card-accessibility findings fixed. No added browser matrix, packages or build step. The product owner approved the current state on January 2; `c2689d9` is synced. Detailed content review, a checked successful publishing run and tagging remain separate open checks.

Requirements: CNT-030, 050–052; GAME-005; SCR-003, 010–017.
Acceptance: AC-53. Settles: O-008.

### 0.6 Math Duel

**Implemented; owner review and publishing remain open.**

- Exact rational arithmetic, whole/nonnegative defaults, level-three chains/precedence and canonical expression deduplication.
- Five conversion categories with exact factors, absolute-zero validation, independently enabled directions and meaningful source values.
- Distinct rounded mistake-based answers, localized EN/HU expressions/units and worked explanations.
- Basic and collapsed Advanced settings, persistence/reset, category overrides and disabled/finite-capacity feedback.
- Working first Catalog entry and recent shortcut; existing match engine, result, review, rematch and exhaustion rules retained.

Verification: 41 core tests and 76 configured UI runs. One bounded Math UX audit; enlarged-phone footer clipping fixed with a focused geometry regression. No dependencies, second state machine or expanded browser matrix. Preview generation is cached so capacity shown before Start remains stable.

Requirements: MATH-001–006, 010–013, 020–025, 030–034; SCR-023.
Acceptance: AC-45–47.

### 0.7 Offline and install

- Versioned cache, update notice, manifest and icons, storage help.

Requirements: PLT-020–025, 042, 043.
Acceptance: AC-48, 49, 50 (offline).

### 0.8 Studio: create

- IndexedDB, quiz list, form editor, image handling, preview with the match's player panel, validation.
- Import and export of `.md` and `.zip` ship here, so no published quiz is ever without a backup.

Requirements: CNT-023, 025, 040–044; STU-001–003, 005–007, 009, 010, 020–024, 050–056; PLT-030, 031, 033, 034, 052.
Acceptance: AC-38–42, 63–66. Settles: ZIP part of O-009.

### 0.9 Studio: exchange

- Markdown view, CSV template and import, AI prompt, categories, full backup, sharing.

Requirements: CNT-031, 032; STU-004, 008, 025, 026, 030–032, 040–045.
Acceptance: AC-43, 44. Settles: CSV part of O-009.

### 0.10 Feel

- Motion for the remaining screens; the duel has its motion since 0.2.
- Generated sound cues, mute and volume; vibration.
- Replace the temporary mascot on empty and fallback screens with the creature (D-033).

Requirements: UX-010–015, 017.

### 1.0 Quality release

- Accessibility, browser matrix, performance budgets and security review.
- Help and About, final README, regression of all scenarios.

Requirements: UX-030, 031, 033; PLT-004, plus a re-check of PRD-001–007.
Acceptance: AC-32 and all earlier ones.

## After 1.0

Solo play against the computer (PRD-L01) first, then the other items in [10-later.md](requirements/10-later.md). Each needs its requirements agreed before planning.

## Execution log

One row per finished step: what shipped, what was verified, what moved.

| Date | Release | Done | Verified | Deviations |
|---|---|---|---|---|
| 2027-01-01 | Before 0.1 | Project instructions, skills, `ux-auditor` agent; requirements 2.0 (D-001–D-024); git repository; this plan (D-025–D-027); temporary mascot art and UX-018 (D-028) | Product owner signed off requirements 2.0 | `input/` deleted after sign-off |
| 2027-01-01 | 0.1 | Skeleton, tokens and themes, components, EN/HU/pseudo, navigation, Settings, fallback and capability registry, UI lab, publish workflow | Core and contrast tests; UI tests in Chrome (AC-54–56, subpath, `file://`, 320 px, 200% text); one `ux-auditor` run, its three defects fixed | Not yet published or tried on real devices, Safari or Firefox; O-007 and the Service Worker part of O-009 stay open until then |
| 2027-01-01 | 0.1 | Published to GitHub Pages. Fixed `src/input/` being ignored by the `input/` rule, so it was never committed; added a test for ignored files | CI green; clean-clone run; live lab loads in Chrome without errors | Real devices, Safari and Firefox still untried |
| 2027-01-01 | 0.2 | Duel tokens, tactile components, arena prototype in three layouts with every match screen, minimum sizes, navigation map; skills and agent updated (D-029–D-031). Fixed the brand name missing on wide screens (0.1) | 13 core and 34 UI tests in Chrome, including every screen at its minimum size in three languages; one `ux-auditor` run, its six defects fixed and tested | Started before the 0.1 device tests, with the product owner's go-ahead. The clickable arena replaces static wireframes |
| 2027-01-01 | 0.2 | Duel redesigned as "Two Halves" after the product owner rejected the first look: creature with clock, logo, two fonts, countdown, verdict, border push, confetti; large figures and layouts for 5 and 6 answers (D-032–D-036) | 13 core and 35 UI tests in Chrome; animation frames checked in both orientations; one `ux-auditor` run, its eight defects fixed | Duel motion moved forward from 0.5. Side by side keyboard now needs 800 × 520 |
| 2027-01-01 | 0.2 | Product owner's review: logo mark in player colours, calmer clock ring, one hierarchy per panel, result as one card, pause by tap, lab controls moved to the lab (D-037, D-038) | 13 core and 35 UI tests in Chrome; no audit, the product owner tests it | |
| 2027-01-01 | 0.2 | Text warning limits lowered (D-039); 0.2 published | 13 core and 35 UI tests, publish run passed | Device tests pending |
| 2027-01-01 | 0.2 gate | Product owner approved the current Two Halves duel state (D-040); release 0.3 may start | Approval recorded; real-device arena testing remains pending | |
| 2027-01-01 | 0.3 | Added Markdown quiz parsing, pure scoring, a match state engine, built-in quiz loading and a real Play launch | Core parser/scoring tests and Play/arena UI tests pass locally | First implementation slice; full 0.3 acceptance coverage remains |
| 2027-01-01 | 0.3 fixes | Fixed selected quiz wiring and made pause a 500 ms hold that immediately drops the ongoing round | 16 core tests; minimum arena sizes, pause holds and quiz selection UI pass | No UX audit run |
| 2027-01-01 | 0.3 fixes | Fixed timeout result marking, replaced browser leave confirmation with the app sheet, kept fullscreen and removed the final-round result countdown | Core timeout tests and minimum-size UI checks pass | No UX audit run |
| 2027-01-01 | 0.3 polish | Unified shell, Play, settings sheets and empty states with the Two Halves duel palette, fonts and control shapes | Minimum-size UI and core suites pass | No UX audit run |
| 2027-01-01 | 0.3 polish | Removed the split player background from application screens; kept shared duel typography, palette accents and control shapes | Minimum-size and text-fit tests pass | No UX audit run |
| 2027-01-01 | Publishing fix | Published built-in quiz Markdown was removed by the app artifact collector | 18 core tests pass; simulated published app retains both quiz Markdown files | GitHub Pages build must rerun |
| 2027-01-01 | 0.3 match flow | Real-match rematch resets scores and readiness, reshuffles questions, and preserves quiz and setup; final-screen quiz selection returns to Play. Fixed answer timing and scoring breakdowns (GAME-040–043, GAME-081) | Core scoring/rematch tests and real-match browser flow, including one-point results, rematch and lab navigation; publishing run passed and live quiz file returned HTTP 200 | Image support, independent answer shuffling and other 0.3 acceptance work remain |
| 2027-01-01 | 0.3 images and answers | Real questions choose one shared set and shuffle each player's order; quiz images load and decode before Ready, invalid images show an error, and the capitals quiz includes a self-made flag (GAME-012–014, GAME-024, CNT-014, CNT-015, CNT-021–022) | 24 core and 47 UI tests in Chrome, including built-in images, real matches and minimum-size arenas | Broader safe SVGs, image-format/browser coverage, parser validation and other 0.3 acceptance work remain |
| 2027-01-01 | 0.3 image UI audit | Fixed the missing device-size fallback while a quiz loads; resizing recovers and alternative setups retain the selected quiz (LAY-007) | One UX audit; its reported defect fixed and tested in Chrome | Safari, Firefox and physical devices remain unverified |
| 2027-01-01 | 0.3 image support | Added Unicode and encoded image paths, safe local SVG definitions and references, and broader AVIF recognition; verified answer shuffling across rounds (CNT-020–024, GAME-010, GAME-012–014) | 25 core and 66 UI tests pass in Chrome, including all five image formats and exact image limits | SVG styles remain unsupported; other browsers and devices unverified. Audit waived by product owner |
| 2027-01-01 | 0.3 local image troubleshooting | Documented using `npm start` instead of VS Code Live Server, whose injected reload script causes SVG rejection (CNT-024) | Retrieved the modified SVG from the reported server on port 5500; built-in capitals image test passes with the project server in Chrome | No validator weakening or UI changes; Safari and Edge not tested |
| 2027-01-01 | 0.3 Live Server configuration | Added workspace configuration to disable Live Server script injection while retaining its default port 5500; documented restart and manual refresh (CNT-024) | Verified the extension maps `useWebExt` to an empty injected script; project-server flag rendering regression passes | The running Live Server needs restarting before port 5500 can be verified; no image validator or gameplay changes |
| 2027-01-01 | 0.3 fixes | Any quicker correct answer earns First (D-046); Home Screen install with manifest, icons and a launch hint on iPhone (D-047, PLT-024) | Core and UI tests in Chrome | Not tried on an iPhone; no offline support yet |
| 2027-01-01 | 0.4 launch panel | Quiz cards open a panel with difficulty, rounds, rules, player names, display and a fixed Start; all settings are remembered and drive the match; fullscreen toggle also in Settings (SCR-020–022, GAME-001–005, GAME-053, GAME-058, UX-020, D-048–D-050) | 27 core and 68 UI tests in Chrome; one UX audit, five defects fixed | Sound settings arrive with 0.5; awaits product owner review |
| 2027-01-01 | 0.4 fix: answer timing | Keys and taps are timed with `performance.now()`, not `event.timeStamp`, so a lagging event clock no longer makes both answers Fast and neither First (D-051, GAME-040) | Real-match test with a stuck event clock failed before and passes after; 27 core and 68 UI tests in Chrome | Safari cause inferred from the symptom; product owner to confirm on the affected Mac |
| 2027-01-01 | 0.4 fix: panel in Safari | Start duel and the lab link in Settings clear the panel's history state, so the panel no longer reopens over the next screen in WebKit (SCR-002); panel navigation tests also run in WebKit, locally and when publishing | Both tests failed in WebKit without the fix; 70 UI runs pass | Desktop Safari itself not tried; some match tests do not yet pass in WebKit |
| 2027-01-01 | Plan | Feel moved after Studio: exchange and the releases renumbered (D-052) | References in the plan, STATUS, TODO and the Studio placeholder text updated | Earlier log rows and decisions use the old numbers |
| 2027-01-02 | 0.4 match rules | Added interruption replacement, leave confirmation and browser leave warning, wake lock and orientation locking, sudden death, round history, player statistics and round review surfaces | 29 core tests pass; targeted Chrome arena, pause and real-match flows pass | Safari, Firefox and physical-device verification remain pending |
| 2027-01-02 | 0.4 review fix | Sudden-death Ready has its own title and guidance instead of Paused; shared Ready layout and Leave control retained (GAME-021, GAME-090–093) | 29 core tests and 13 targeted Chrome UI tests pass, including tied match through sudden death to winner, navigation/Shift/Enter with pause control focused, and all minimum layouts in EN/HU/pseudo; one bounded UX check, no new defects | No separate navigation-key pause reproduced; the screenshot was the mislabelled sudden-death Ready screen. Not committed or published |
| 2027-01-02 | 0.4 publishing fix | Scope leave/unload guard to unfinished real matches; loading, initial Ready, final and demo navigation remain free. Confirmed Leave clears the panel and honours the requested destination (SCR-002, GAME-063, GAME-073) | Four failed CI cases pass locally; active-match cancellation keeps the same match; all 71 UI runs (Chrome and tagged WebKit), 29 core tests and diff whitespace check pass | Local fix commit `f0873d4`; no workflow changes; not yet pushed |
| 2027-01-02 | CI setup | Replace Linux package installation with prebuilt browser system libraries; cache lockfile-matched Chromium/WebKit downloads; bound install/test/job time and cancel stale test runs | Official base image manifest exists; workflow YAML parses; 29 core tests and diff check pass; all existing UI tests retained | Hosted container execution and elapsed time await the next push; no speed claim until measured |
| 2027-01-02 | Handover | Consolidated published implementation, owner-reported testing, remaining 0.4 work and next-step order; corrected GAME-011 being prematurely checked | GitHub run 13 passed and published `77e1d94`; run 14 for `6094734` failed in under a minute with container Git `dubious ownership`; owner reports completing tests | Documentation only; CI ownership remains the first fix. Browser setup timing, full device matrix and release tags remain open |
| 2027-01-02 | 0.4 closure | Exact-workspace Git trust; complete image/explanation/player/scoring review; per-quiz recent-question persistence; stable interruption selection; last-round pause and delayed leave; sudden-death equality, deadline, reuse, pause and attempt fixes; fullscreen recovery; parser structures, duplicate answers, warnings and exact limits | 34 core tests; all 72 UI runs in about 25 seconds; workflow YAML and whitespace checks. One bounded UX audit; fullscreen/score overlap fixed and regression added | No gameplay margin introduced: browser-co-timed commits settle in one frame. Hosted CI/cache/publishing and review/tag gate remain unverified; no expanded browser/hardware matrix or final mascot art |
| 2027-01-02 | 0.5 Catalog | Responsive quiz cards, accent-insensitive search, searchable category/content-language filters, empty clearing, preserved filters/scroll and persistent recent quizzes; four built-ins with 30 questions and ten per difficulty; explicit Math/Studio availability | 37 core tests and 74 configured UI runs, including real match return/recent reload, Hungarian enlarged phone text and existing EN/HU/pseudo layout and WebKit launch checks; one bounded UX audit, both findings fixed | Owner fact/difficulty review, hosted publishing and release/tag approval remain open. No Math, Studio, offline, new dependencies or expanded browser matrix |
| 2027-01-02 | 0.5 approval | Product owner approved the current Catalog state; next planned implementation is 0.6 Math Duel | Explicit owner approval; local branch synced at `c2689d9` | Detailed quiz fact-review, hosted publishing verification and tags are not inferred from state approval; no implementation or tests repeated |
| 2027-01-02 | 0.6 Math Duel | Exact arithmetic/conversions, localized distinct answers and worked explanations; remembered basic/Advanced settings; working Catalog/recent entry and shared match flow | 41 core tests and 76 UI runs; one bounded UX audit, enlarged-phone footer finding fixed and regression added | Owner review and hosted publishing/tagging remain open. Finite pool exhaustion and sudden-death repeats retain existing quiz rules; no new dependencies or browser matrix |
