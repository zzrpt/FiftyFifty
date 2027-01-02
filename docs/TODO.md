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
- [ ] Release 0.5 Catalog (implementation complete; owner content review/publishing gate remains)
  - [x] Quiz cards: descriptions, translated categories, counts, content languages, category icons and consistent responsive grid (CNT-030, SCR-011, 012, 016)
  - [x] Accent-insensitive title/description search, searchable category picker, content-language filter and clearable empty results (SCR-013–015)
  - [x] Preserve search, filters, category-picker state and scroll across navigation and matches (SCR-003)
  - [x] Recently played quizzes, recorded when the first question appears and remembered across reload (SCR-017)
  - [x] Four built-ins with 30 questions each and ten per difficulty; all validate using the shared parser (CNT-050, 051, 053; AC-53)
  - [x] Math Duel availability note and Import/Create entry to Studio; actual features stay in 0.6/0.8 (SCR-010, D-053)
  - [x] Focused Catalog tests, existing UI regressions and one bounded UX audit; enlarged-phone layout and card accessibility findings fixed
  - [x] Product owner approves the current Catalog state on January 2
  - [ ] Product owner reviews all 120 facts, distractors, explanations and difficulty labels (CNT-052); O-008 stays open until then
  - [x] Sync Catalog implementation `c2689d9`
  - [ ] Verify hosted publishing and tag 0.5 after the remaining checks
- [ ] Release 0.6 Math Duel (implementation complete; review/publishing gate remains)
  - [x] Exact arithmetic, precedence/chains, conversion factors, temperature guards and localized expressions (MATH-010–013, 020–025, 032, 034; AC-45–47)
  - [x] Distinct rounded mistake-based answers and worked explanations (MATH-030, 031, 033)
  - [x] Remembered basic/Advanced settings, individual directions, overrides, reset, disabled Start and finite-capacity notice (MATH-001–006; SCR-023)
  - [x] Working Catalog/recent entry and shared launch/match/result/rematch flow
  - [x] Focused core/UI tests and one bounded UX audit; enlarged-phone footer finding fixed
  - [ ] Product owner review, including small-pool reuse under the existing interruption/sudden-death rules
  - [ ] Verify hosted publishing and tag after approval
- [ ] Replace the temporary mascot art with final artwork ([preview](design/mascot/preview.html), D-028); decide on animation before release 0.10

## Open points

| ID | Topic |
|---|---|
| O-001 | Player versus computer for solo play: difficulty, response timing, UI, scoring. Architecture must allow it from the start. |
| O-003 | Minimum playable width and height per layout (D-006, D-023), and the diamond with long answers in a narrow panel. Measured and set in release 0.2 (D-030, D-039); confirm on devices. |
| O-007 | Keyboard limits: some keyboards drop simultaneous keys, and Windows may offer Sticky Keys after repeated Shift presses. Test on hardware. |
| O-008 | Four required built-ins now have 30 questions each. Product owner fact/difficulty review and final content approval remain (CNT-050–052). |
| O-009 | Validate early: Service Worker install and update on GitHub Pages; ZIP and CSV handling without libraries; text thresholds and Ready hold on real devices. |
