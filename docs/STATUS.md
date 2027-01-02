# Status and handover

As of 2027-01-02. Read this first in a new session, then [TODO.md](TODO.md), [DECISIONS.md](DECISIONS.md) and the current release in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Where we are

- Release 0.1 (foundation and UI lab) is published: <https://zzrpt.github.io/FiftyFifty/#/lab>. Not yet tried on real devices, not tagged.
- Release 0.2 (Arena prototype) is published: <https://zzrpt.github.io/FiftyFifty/#/arena>. Not yet tried on real devices, not tagged.
- The first 0.2 look was rejected as generic. The duel was redesigned as **Two Halves** (D-032 to D-036), chosen from three [live directions](design/directions/index.html). The shell and launch surfaces now share its visual language (D-043, D-044).
- After the product owner's first review, the duel was decluttered (D-037, D-038): logo mark in player colours, thinner clock ring, one hierarchy per panel, result as one card, pause by one tap, lab controls on the lab page. **The product owner approved this state (D-040).** No audit was run on it.
- **Release 0.4 code gaps are closed** in `93e99de`, with hosted publishing and the review/tag gate still unverified here (D-049).
- **Release 0.5 Catalog is implemented and its current state approved by the product owner** on January 2: responsive cards, search and category/language filters, return-state restoration, persistent recent quizzes and all four 30-question built-ins (`c2689d9`). Detailed fact/difficulty review and verified publishing remain separate open checks.
- **Release 0.6 Math Duel is implemented:** exact arithmetic and five conversion categories, distinct answers, EN/HU formatting, remembered basic/Advanced settings and the shared launch, match, result and rematch screens. Owner review and publishing remain open.
- **Last verified published application:** `77e1d94`, from [run 13](https://github.com/zzrpt/FiftyFifty/actions/runs/53277230318). The worktree started this step synced at `93e99de`; no newer hosted run was checked during Catalog work.
- **Verification:** 41 core tests and 76 configured UI runs (Chrome plus existing tagged WebKit cases). One bounded Math UX audit found enlarged-phone footer clipping; Math now reserves space for Start and scrolls oversized warnings, with a geometry regression. Full device/browser certification and actual screen-reader announcements remain unverified.
- **CI ownership fix:** the test job trusts only `GITHUB_WORKSPACE`. Local repository tests pass; hosted container/cache/setup timing and publishing need a checked successful run. No new test tools or browser matrix were added.

## Next steps

1. **Review 0.6 Math Duel**, including Advanced directions and narrow ranges. After approval, next implementation is **0.7 Offline and install**.
2. **Verify one hosted run through publishing.** The Catalog commit is synced; no hosted run was checked here. Do not expand the CI matrix or promise setup speed before measuring it.
3. Product owner reviews the four quiz files: correct answers, distractors, explanations and difficulty labels (CNT-052). Approval of the current state is recorded; a detailed fact-review was not separately reported. Finish outstanding release/tag gates without repeating the approved UI review.
4. Keep full Safari/Firefox/physical-device and keyboard hardware checks explicit. Final certification is planned for 1.0; final mascot work stays in 0.10.

## Latest: 0.6 Math Duel

- MATH-001–006, 010–013, 020–025 and 030–034: pure injected-randomness generation, exact factors and rational arithmetic, whole/nonnegative defaults, level-three chains/precedence, rounded distinct answers and worked explanations.
- Arithmetic/conversion sources and enabled categories are sampled uniformly before bounded retries. Finite source exhaustion is reported before Start; the preview pool is retained for the match so displayed capacity cannot change randomly on launch.
- Advanced ranges, negatives/decimals, precision, category overrides and independently enabled directions use native controls. Each category lists its enabled directions and can clear them before selecting a single pair. Math settings reset independently of common match preferences.
- Existing scoring, interruptions, sudden-death question repeats and oldest-question reuse after pool exhaustion remain unchanged. Generated pool expressions are unique, including commutative equivalents; exceptionally small pools still follow the shared exhaustion rules. Math IDs are not written to authored-quiz question history.
- Two focused UI flows cover disabled/persisted settings and narrow capacity, Hungarian C→K through result/rematch/recent entry, and enlarged-phone footer geometry. No new dependencies, state machine or browser matrix.

## Previous: 0.5 Catalog

- Search ignores case, accents and Unicode decomposition in titles/descriptions. Filters use content language, independently of the interface; all six built-in category names ship in EN/HU.
- Search and filters remain mounted while results update. Returning restores filters, category search/open state and scroll. Recently played IDs are stored separately, capped at eight, and recorded only when a question appears; storage failure is logged and play remains available.
- Cards use a uniform grid, category icons, three-line titles, two-line descriptions and aligned metadata. Enlarged phone text wraps the icon above the copy rather than starving its width. Full title/description remain available in the launch sheet and accessible card content.
- Math Duel now opens its working launch sheet; Import/Create still leads to the Studio placeholder (0.8).

| Built-in file | Language | Questions | Per difficulty |
|---|---|---|---|
| [European Capitals](../quizzes/european-capitals/quiz.md) | en | 30 | 10 |
| [Everyday Science](../quizzes/everyday-science/quiz.md) | en | 30 | 10 |
| [Hungarian counties and county seats](../quizzes/hungarian-counties/quiz.md) | hu | 30 | 10 |
| [Hungarian kings](../quizzes/hungarian-kings/quiz.md) | hu | 30 | 10 |

Human review is still required. Starting references include the [KSH Regional Atlas](https://www.ksh.hu/regionalatlas_counties) and [Britannica: Louis I](https://www.britannica.com/biography/Louis-I-king-of-Hungary); these are not a certification of every question. The existing Hungarian flag remains self-made; new cards use our icon set, with no new external image assets.

## Previous: 0.4 bounded implementation

- Review renders decoded question/correct/chosen images, full enabled explanations, separate player answers, response times and Correct/Fast/First breakdowns (GAME-083).
- Recent question IDs are stored independently per quiz, capped at 1000; new matches and rematches prefer unseen, then older questions. Storage failure logs a warning and does not block play (GAME-011).
- Interruptions retain the pool and consume unseen questions first, falling back to the oldest only once exhausted. Resolved history and requested round count survive; no undefined question after replacement (GAME-070–072).
- Sudden-death commits handled in one browser frame can resolve equal timestamps correctly; any nonzero lead wins, with no artificial 200 ms margin. Third undecided attempt ties; interruption does not consume an attempt; pause waits until an attempt resolves (GAME-090–097).
- Last normal round does not offer pause. Back during an unresolved round waits for its resolution before opening confirmation; cancellation keeps its score and gives its result a fresh countdown (GAME-060, GAME-063).
- Fullscreen recovery is keyboard/touch/mouse accessible outside live questions, at the opposite reserved control edge. Unsupported/denied fullscreen never blocks play (UX-022, UX-023).
- Parser rejects discarded structures and normalized duplicate answers; checks actual UTF-8 bytes and 1000-question limits, and emits metadata/long-content warnings (CNT-040–045).

## What has been done

| Step | Result |
|---|---|
| Setup | [Project instructions](../.github/copilot-instructions.md), [skills](../.github/skills) and the [`ux-auditor` agent](../.github/agents/ux-auditor.agent.md) |
| Requirements | [2.0](requirements/README.md), rewritten from the initial input, signed off; `input/` deleted |
| Planning | [Releases 0.1 to 1.0](IMPLEMENTATION_PLAN.md) |
| Mascot | Five static poses in [`assets/mascot/`](../assets/mascot/), **temporary** (D-028); [preview](design/mascot/preview.html) with an animated sleeping trial |
| Release 0.1 | Built, audited, published |
| Release 0.2 | Built, audited, redesigned as Two Halves and audited again; [navigation map](design/navigation.md) |

## What release 0.1 contains

| Area | Where |
|---|---|
| Startup checks (`file://`, old browser, stored theme) | [`boot.js`](../src/boot.js), static messages in [`index.html`](../index.html) |
| Wiring, routes, panels | [`src/app/`](../src/app/) |
| Capability registry (screen size and browser needs) | [`features.js`](../src/app/features.js), [`requirements.js`](../src/core/requirements.js) |
| Pure logic | [`src/core/`](../src/core/) |
| English, Hungarian, pseudo-locale | [`src/i18n/`](../src/i18n/) |
| Keyboard and pointer adapters | [`src/input/`](../src/input/) |
| Storage, environment, Service Worker | [`src/platform/`](../src/platform/) |
| Tokens, themes, components, views | [`src/ui/`](../src/ui/) |
| Tests | [`tests/core/`](../tests/core/), [`tests/ui/`](../tests/ui/) |

- [`sw.js`](../sw.js) is an install and update trial only. It caches nothing; offline play is release 0.7.
- Studio remains a placeholder. Play lists built-in quizzes and opens the launch panel.

## What release 0.2 adds

| Area | Where |
|---|---|
| Arena view: panel, pause button, lab controls (shown by the lab) | [`src/ui/views/arena/`](../src/ui/views/arena/) |
| Scripted state, retained only for the lab prototype; real quizzes use the match engine | [`demo.js`](../src/ui/views/arena/demo.js), [`samples.js`](../src/ui/views/arena/samples.js) |
| The creature with the clock ring, the logo | [`creature.js`](../src/ui/components/creature.js), [`logo.js`](../src/ui/components/logo.js) |
| Text and layout fitting | [`fit.js`](../src/ui/fit.js) |
| Keyboard highlight and interaction timings | [`highlight.js`](../src/core/highlight.js), [`timing.js`](../src/core/timing.js) |
| Tap and hold input | [`taps.js`](../src/input/taps.js), [`hold.js`](../src/input/hold.js) |

Any arena state opens by link: `#/arena?setup=facing&screen=result&sample=long&timers=stopped`.

## Run, test, publish

Commands are in the [README](../README.md).

- UI tests use the installed Chrome locally, and Playwright's WebKit for tests tagged `@webkit` (once: `npx playwright install webkit`). Do not set `CI=1` on the development machine: it selects Playwright's Chromium, which is not installed there.
- Every push to `main` tests and publishes through [`publish.yml`](../.github/workflows/publish.yml). After a push, check that the run passed.
- Commit e-mail is set in the repository's local git config; a fresh clone needs it set again.

## Lessons

- An unanchored `input/` ignore rule also hid `src/input/`. Tests passed locally and the first publish failed. The rule is now `/input/`, and [`repository.test.js`](../tests/core/repository.test.js) guards against it.
- Check layouts at 200% text, not only at 320 px. The one `ux-auditor` run found focus hidden under the sticky header and a keypad overflowing, both only there. Its third defect was a shared key cap losing its highlight while one of its keys was still held. All three are fixed and tested.

- Browsers send no `click` while another finger is down. In a match, buttons in a panel must go through [`taps.js`](../src/input/taps.js).
- A navigation from inside a panel must call `discardPanel()` first: WebKit keeps the history state on `location.replace`, Chrome does not.
- Do not time input with `event.timeStamp`: Safari's can lag behind `performance.now()` (D-051).
- Anything drawn again during a question must keep its deadline; a fresh clock gives a player extra time.

- A pressed tile moves away under the finger. Decide whether a tap is inside from where the tile was when the press began, not from what lies under the finger on release.
- When one half of the creature moves alone, only its depth may change. Any change along the border shows the cut edge.

## Not verified

- A complete Safari/Firefox/physical-device matrix. The product owner has tested the current implementation, but did not specify the matrix. Only tagged navigation tests are configured for WebKit; broader WebKit image decoding and match flows remain unverified.
- A Service Worker update on the published site.
- Keyboard limits with simultaneous keys (O-007).

## How we work

- The product owner decides on gameplay, design and scope. Ask before a significant choice; challenge requirements that are unrealistic or add little.
- Answers are kept short.
- Commit each finished step and log it. Push only with the product owner's permission.
- One `ux-auditor` run per finished UI step, unless the product owner waives it. For review fixes: validate quickly and let the product owner test.
