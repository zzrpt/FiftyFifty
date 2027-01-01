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
- [ ] Product owner sign-off of requirements 2.0
- [ ] Delete `input/` after the review

## Phase 2: UX and design system (`docs/design/`)

- [ ] Input and posture scenarios: phone, tablet, desktop
- [ ] Screen and state wireframes with navigation map
- [ ] Design tokens, typography, colour, icons, components and states
- [ ] Clickable prototype of the catalog, launch panel and duel arena, tested on real devices

## Phase 3: Architecture and plan (`docs/architecture/`, `docs/plan/`)

- [ ] Folder structure, module contracts, game state machine
- [ ] Storage model, offline strategy, input timing fairness
- [ ] Test strategy
- [ ] Phased implementation plan, UX first, one document per phase with an execution log

## Phase 4 onwards: Implementation

Defined by the Phase 3 plan. Every step delivers a testable UI.

## Open points

| ID | Topic |
|---|---|
| O-001 | Player versus computer for solo play: difficulty, response timing, UI, scoring. Architecture must allow it from the start. |
| O-003 | Minimum playable width and height per layout (D-006, D-023), and the diamond with long answers in a narrow panel. Set from the Phase 2 prototype. |
| O-007 | Keyboard limits: some keyboards drop simultaneous keys, and Windows may offer Sticky Keys after repeated Shift presses. Test on hardware. |
| O-008 | Built-in quiz content: final list and question writing (CNT-050–052). |
| O-010 | Mascot: whether to use it and where. Decide in Phase 2. Character sheet: [design/assets/mascot.png](design/assets/mascot.png). |
| O-009 | Validate early: Service Worker install and update on GitHub Pages; ZIP and CSV handling without libraries; text thresholds and Ready hold on real devices. |
