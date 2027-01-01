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
- [ ] Complete and verify release 0.3
  - [ ] Complete image and parser validation, including SVG stylesheets/inline styles and broader browser coverage (CNT-014, CNT-015, CNT-020–022, CNT-024)
  - [x] Test PNG, JPEG, WebP, AVIF and safe static SVG decoding in Chrome (CNT-020, CNT-024)
  - [x] Decode question and answer images before the match and ship a built-in quiz with an image (GAME-024)
  - [x] Select a shared answer set and independently shuffle each player's order (GAME-012–014)
  - [ ] Complete the remaining match and launch acceptance scenarios
- [ ] Replace the temporary mascot art with final artwork ([preview](design/mascot/preview.html), D-028); decide on animation before release 0.5

## Open points

| ID | Topic |
|---|---|
| O-001 | Player versus computer for solo play: difficulty, response timing, UI, scoring. Architecture must allow it from the start. |
| O-003 | Minimum playable width and height per layout (D-006, D-023), and the diamond with long answers in a narrow panel. Measured and set in release 0.2 (D-030, D-039); confirm on devices. |
| O-007 | Keyboard limits: some keyboards drop simultaneous keys, and Windows may offer Sticky Keys after repeated Shift presses. Test on hardware. |
| O-008 | Built-in quiz content: final list and question writing (CNT-050–052). |
| O-009 | Validate early: Service Worker install and update on GitHub Pages; ZIP and CSV handling without libraries; text thresholds and Ready hold on real devices. |
