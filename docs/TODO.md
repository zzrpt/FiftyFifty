# TODO

Decisions are in [DECISIONS.md](DECISIONS.md). Each phase ends with a review before the next starts.

## Phase 0: Foundations

- [x] Review `input/` (SRS v1.2 and mockups)
- [x] Settle setup decisions
- [x] Create project instructions, skills and the `ux-auditor` agent
- [x] Initialize the git repository

## Phase 1: Requirements ([requirements/](requirements/README.md))

- [x] Rewrite the input specification as canonical requirements 2.0
- [x] Value and feasibility check: keep, change, defer or drop
- [x] Acceptance scenarios and traceability
- [x] Product owner review of the open proposals (D-013 to D-021)
- [x] Product owner sign-off of requirements 2.0
- [x] Delete `input/` after the review

## Phase 2 onwards: releases

Planned and tracked in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

- [x] Build release 0.1
- [x] Set Pages source to GitHub Actions and publish 0.1: <https://zzrpt.github.io/FiftyFifty/>
- [ ] Try `#/lab` on phone, tablet and desktop (keyboard and multi-touch, Service Worker trial); tag `v0.1.0`
- [ ] Try `#/arena` on phone, tablet and desktop; tag `v0.2.0` (look approved for release 0.3 by D-040)
- [ ] Release 0.4, including the open 0.3 items (D-049)
  - [x] Launch panel with all match settings and player names (SCR-020–022, GAME-001–004) — published
  - [x] Fix Safari: lost First point (D-051) and launch panel reopening over the match — published; full browser matrix remains open
  - [x] Interruptions and leaving; fullscreen way back, wake lock, orientation lock (GAME-070–073, UX-022)
  - [x] Sudden death (GAME-090–097, D-048)
    - [x] Fix sudden-death Ready being labelled Paused; verify navigation/Shift/Enter cannot trigger pause — published
  - [x] Round review and statistics baseline (GAME-082, 083)
  - [x] Complete review content and its acceptance check: images, explanations, separate choices/times and scoring breakdown (GAME-083, AC-61)
  - [x] Prefer questions not seen recently across matches, with per-quiz device history (GAME-011)
  - [x] Parser validation: required title, unsupported structure, duplicate answers, metadata/length warnings and UTF-8/question limits (CNT-040–045)
  - [ ] Browser/device image coverage, including WebP and AVIF in Safari (CNT-020, 024); no expanded automated matrix in this pass
  - [x] Test PNG, JPEG, WebP, AVIF and safe static SVG decoding in Chrome (CNT-020, CNT-024)
  - [x] Decode question and answer images before the match and ship a built-in quiz with an image (GAME-024)
  - [x] Select a shared answer set and independently shuffle each player's order (GAME-012–014)
  - [x] Close demonstrated match-rule gaps: interruption exhaustion, resume flags, last-round pause, delayed leave and sudden-death edge cases (AC-12–21, GAME-060–063, 070–072, 090–097)
    - [x] Fix four publishing-run navigation failures; retain confirmation for an unfinished real match (SCR-002, GAME-063)
  - [x] Product owner reports completing tests on January 2 — exact browser/device/scenario scope unspecified
  - [x] Fix container Git ownership by trusting only the exact workspace; workflow syntax and local repository tests verified
  - [ ] Verify browser cache/setup and publishing in one hosted run after sync; finish the 0.4 review/tag gate
- [ ] Replace the temporary mascot art with final artwork ([preview](design/mascot/preview.html), D-028); decide on animation before release 0.10

## Open points

| ID | Topic |
|---|---|
| O-001 | Player versus computer for solo play: difficulty, response timing, UI, scoring. Architecture must allow it from the start. |
| O-003 | Minimum playable width and height per layout (D-006, D-023), and the diamond with long answers in a narrow panel. Measured and set in release 0.2 (D-030, D-039); confirm on devices. |
| O-007 | Keyboard limits: some keyboards drop simultaneous keys, and Windows may offer Sticky Keys after repeated Shift presses. Test on hardware. |
| O-008 | Built-in quiz content: final list and question writing (CNT-050–052). |
| O-009 | Validate early: Service Worker install and update on GitHub Pages; ZIP and CSV handling without libraries; text thresholds and Ready hold on real devices. |
