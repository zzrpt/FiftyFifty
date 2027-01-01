# Status and handover

As of 2027-01-01. Read this first in a new session, then [TODO.md](TODO.md), [DECISIONS.md](DECISIONS.md) and the current release in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Where we are

- Release 0.1 (foundation and UI lab) is published: <https://zzrpt.github.io/FiftyFifty/#/lab>.
- **Waiting for the product owner** to try it on their own devices. It is not tagged yet.
- **Release 0.2 (Arena prototype) is not started. Do not start it without the product owner's go-ahead.**

## Next steps

1. Get the device results: multi-touch, two people on one keyboard, both themes, rotation, the Service Worker trial and the **Copy report** output. Safari and Firefox matter most.
2. Fix what they show. Record O-007 and the Service Worker part of O-009 in [TODO.md](TODO.md) and [DECISIONS.md](DECISIONS.md).
3. Tag `v0.1.0`, set 0.1 to done in the plan and add a log row.
4. Start 0.2. It ends with a gate: the product owner approves the look before 0.3.

## What has been done

| Step | Result |
|---|---|
| Setup | [Project instructions](../.github/copilot-instructions.md), [skills](../.github/skills) and the [`ux-auditor` agent](../.github/agents/ux-auditor.agent.md) |
| Requirements | [2.0](requirements/README.md), rewritten from the initial input, signed off; `input/` deleted |
| Planning | [Releases 0.1 to 1.0](IMPLEMENTATION_PLAN.md) |
| Mascot | Five static poses in [`assets/mascot/`](../assets/mascot/), **temporary** (D-028); [preview](design/mascot/preview.html) with an animated sleeping trial |
| Release 0.1 | Built, audited, published |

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

- [`sw.js`](../sw.js) is an install and update trial only. It caches nothing; offline play is release 0.8.
- The duel does not exist yet. Screens other than the lab and Settings are placeholders.

## Run, test, publish

Commands are in the [README](../README.md).

- UI tests use the installed Chrome locally. Do not set `CI=1` on the development machine: it selects Playwright's Chromium, which is not installed there.
- Every push to `main` tests and publishes through [`publish.yml`](../.github/workflows/publish.yml). After a push, check that the run passed.
- Commit e-mail is set in the repository's local git config; a fresh clone needs it set again.

## Lessons

- An unanchored `input/` ignore rule also hid `src/input/`. Tests passed locally and the first publish failed. The rule is now `/input/`, and [`repository.test.js`](../tests/core/repository.test.js) guards against it.
- Check layouts at 200% text, not only at 320 px. The one `ux-auditor` run found focus hidden under the sticky header and a keypad overflowing, both only there. Its third defect was a shared key cap losing its highlight while one of its keys was still held. All three are fixed and tested.

## Not verified

- Safari, Firefox and real devices.
- A Service Worker update on the published site.
- Keyboard limits with simultaneous keys (O-007).

## How we work

- The product owner decides on gameplay, design and scope. Ask before a significant choice; challenge requirements that are unrealistic or add little.
- Answers are kept short.
- Commit each finished step and log it. Push only with the product owner's permission.
- One `ux-auditor` run per finished UI step.
