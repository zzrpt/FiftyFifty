# FiftyFifty Duel Quiz

Local, two-player duel quiz for the web, hosted on GitHub Pages.

## Source of truth

- `docs/` is canonical. Start with `docs/STATUS.md`, `docs/TODO.md`, `docs/DECISIONS.md` and the current release in `docs/IMPLEMENTATION_PLAN.md`. Log each finished step there.
- Requirements are signed off and live in `docs/requirements/` (index in `README.md`). Read only the files the task needs and cite requirement IDs.
- Do not use `input/`. It is superseded.
- Never change gameplay rules silently. Record new decisions in `docs/DECISIONS.md`.

## Hard rules

- Vanilla HTML, CSS and JavaScript ES modules. No build step. No runtime dependencies or network calls. Dev-only test tools are allowed.
- Must work on a GitHub Pages project subpath and on localhost. `file://` is not supported.
- UX first: every new function ships with a UI that can be tested.
- Reuse design tokens, components and pure logic. No duplication.
- Every screen works with touch, keyboard and mouse, and with long translated text.
- Challenge requirements that are unrealistic or add little value. Say so before building them.

## Time and ROI

- Prefer the smallest complete implementation that addresses the request.
- Stop and report at a time/complexity boundary instead of continuing an open-ended pass.
- Do not add speculative refactors, audits, test coverage or browser matrices unless the task or signed-off release plan requires them.
- Use the smallest test that can prove the change; run broader suites only when the focused check and repository state justify it.
- Check remaining value periodically; if the next step has low confidence or low return, stop with a clear handover instead of pursuing completeness.

## Skills

Load only what the task needs:

| Task | Skill |
|---|---|
| Hosting, offline, storage, browser APIs | `static-web-platform` |
| Folders, modules, state, testing | `frontend-architecture` |
| Any visual or component work | `design-system` |
| Layouts, devices, input | `responsive-input` |
| Minimum requirements, unsupported devices or features | `device-support` |
| Any user-facing text or text-sized control | `i18n-layout` |

When a UI step is finished, run the `ux-auditor` agent once.
