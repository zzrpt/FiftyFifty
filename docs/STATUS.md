# Status and handover

As of 2027-01-01. Read this first in a new session, then [TODO.md](TODO.md), [DECISIONS.md](DECISIONS.md) and the current release in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Where we are

- Release 0.1 (foundation and UI lab) is published: <https://zzrpt.github.io/FiftyFifty/#/lab>. Not yet tried on real devices, not tagged.
- Release 0.2 (Arena prototype) is published: <https://zzrpt.github.io/FiftyFifty/#/arena>. Not yet tried on real devices, not tagged.
- The first 0.2 look was rejected as generic. The duel was redesigned as **Two Halves** (D-032 to D-036), chosen from three [live directions](design/directions/index.html). The shell and launch surfaces now share its visual language (D-043, D-044).
- After the product owner's first review, the duel was decluttered (D-037, D-038): logo mark in player colours, thinner clock ring, one hierarchy per panel, result as one card, pause by one tap, lab controls on the lab page. **The product owner approved this state (D-040).** No audit was run on it.
- **Release 0.4 is in progress** (the open 0.3 gaps are part of it, D-049). Step 1, the launch panel with all match settings, is published and **awaits the product owner's review**. The capitals quiz includes a flag; answers are selected and shuffled per player; quiz images are checked and decoded before the match.
- Two bugs the product owner found on desktop Safari are fixed and published (commit `36cf638`, publish run passed): quicker answers lost the **First** point (D-051), and the launch panel reopened over the match and blocked the keys. **Awaiting the product owner's confirmation.**
- Local 0.4 review fix: tied scores now show **Sudden death**, not **Paused**, with an explanation and both Ready controls. A real-match regression covers entering sudden death and winning; navigation/Shift/Enter do not pause even with the pause control focused. 13 targeted Chrome UI tests and 29 core tests pass; one bounded UX check found no new defects. Not committed or published.
- Publishing fix after `118ba64` (local commit `f0873d4`): the leave guard applies only to unfinished real matches, not loading, initial Ready, finished matches or the lab demo. Confirmed Leave clears the panel and uses the requested destination. All four failed CI cases now pass locally; full suite: 71 UI runs (Chrome and tagged WebKit), 29 core tests. Not yet pushed.
- CI setup fix: remove `--with-deps` (Linux package installation), supply system libraries through a verified prebuilt Playwright image, and cache browsers matching the lockfile. New pushes cancel stale test runs; browser installation and UI tests are limited to 3 minutes each. YAML and 29 core tests pass locally; hosted runtime and timing must be verified after sync.

## Next steps

1. Get the product owner's confirmation of both Safari fixes and review of the launch panel.
2. Finish the remaining 0.4 acceptance scenarios and parser/browser coverage. Interruptions and leaving, sudden death (D-048), round review and statistics are implemented.
3. Collect the product owner's device feedback and fix only real problems.
4. Get the device results, for both releases at once. Lab: multi-touch, two people on one keyboard, rotation, the Service Worker trial (0.1.0 to 0.2.0 is a real update) and **Copy report**. Arena: reach, readability, Ready hold, minimum sizes. Safari and Firefox matter most.
5. Record O-003, O-007 and O-009 in [TODO.md](TODO.md) and [DECISIONS.md](DECISIONS.md).
6. Tag `v0.1.0` (commit `069924a`) and `v0.2.0`, and update the plan.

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
| Scripted state, **to be replaced by the match engine in 0.3** | [`demo.js`](../src/ui/views/arena/demo.js), [`samples.js`](../src/ui/views/arena/samples.js) |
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

- Safari, Firefox and real devices. Only the `@webkit` tests pass reliably in WebKit. In a run of the whole suite before they were added, other tests failed too: some press a key while the match is still redrawing after a direct load, one expects focus on a clicked button, which Safari does not give, and the WebP and AVIF decoding tests failed for a reason not yet checked.
- A Service Worker update on the published site.
- Keyboard limits with simultaneous keys (O-007).

## How we work

- The product owner decides on gameplay, design and scope. Ask before a significant choice; challenge requirements that are unrealistic or add little.
- Answers are kept short.
- Commit each finished step and log it. Push only with the product owner's permission.
- One `ux-auditor` run per finished UI step, unless the product owner waives it. For review fixes: validate quickly and let the product owner test.
