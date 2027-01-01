# Traceability

Where every item of the input specification (SRS 1.2) and mockups went. This file exists so the input folder can be deleted.

**Kept** = same intent. **Changed** = differs, reason given. **Later** / **Dropped** = not in v1.

## Specification sections

| Input | Result | Now |
|---|---|---|
| §0 terms | Kept | 01 glossary |
| §0.1 scope | Changed: two monitors later | 01 |
| §1 principles | Kept | PRD-001–007 |
| TECH-001, 002 | Kept | PLT-001, 002 |
| TECH-003, 004 | Kept | PLT-020–022 |
| TECH-005, 007, 008 | Kept | PLT-030, 023, GAME-073 |
| TECH-006 `file://` | Dropped: modules do not load from disk (D-001) | PLT-002 |
| §2 modules, security | Kept; structure moves to architecture docs | PLT-003, 050–052 |
| §3 screens and hierarchy | Changed: Admin is now Studio; no dual-monitor pairing | 04 |
| §3.1 catalog | Kept; added accent-free search, covers, recents | SCR-010–017 |
| UX-001–003 | Kept | UX-001–003 |
| UX-004, 005, 007, 008 | Kept; play minimum may exceed 320 px (D-006) | LAY-004–009 |
| UX-006 | Kept | UX-030, 031 |
| UX-009 | Kept | GAME-057, CNT-044 |
| UX-010 | Changed: three named play setups | LAY-001–003, 012, SCR-021 |
| UX-011–013 | Changed: result details moved from the round to the review after the match (D-022) | SCR-032, 021, GAME-050, 051, 083 |
| UX-014 | Changed: guide is on Ready; no swap advice in v1 | INP-040, 041 |
| Breakpoint table | Changed: layouts follow content fit and posture, not fixed widths | LAY-006, SCR-016 |
| FULL-001, 002 | Changed: requested on Start duel only (D-012) | UX-020 |
| FULL-003–005 | Kept | UX-021–023 |
| FULL-006 | Kept | PLT-024 |
| Browser matrix | Kept, made precise | PLT-010 |
| §5 settings | Changed: Mixed difficulty option, the quiz default; question time limited to 5–60 s; rounds to 100; result time automatic; mouse hold later | 02 |
| §5 question selection | Changed: still random without repetition, but unseen questions are preferred | GAME-010, 011 |
| §6 end message "configurable" | Changed: picked from a localized set; custom messages later | GAME-080, PRD-L08 |
| §6 round flow | Changed: Ready not repeated every round; committed choice hidden | GAME-020–030 |
| §6 scoring | Kept | GAME-040–042 |
| §6 explanation 3 s | Changed: countdown scales with length and one player cannot stop it | GAME-053, 054, 059 |
| §6.1 shuffle | Kept | GAME-014 |
| §6.2 sudden death | Changed: tie after 3 undecided attempts | GAME-090–097 |
| §6.3 pause | Changed: after the round; no freeze (D-010) | GAME-060–062 |
| §6.4 leaving | Kept; exit waits for the round to end | GAME-063, 073 |
| §7 facing, side by side | Changed: side by side touch needs a tablet-sized area (D-023) | 03 |
| §7 dual monitor | Later (D-007), details preserved | [10-later.md](10-later.md) |
| §7.1.1 A/S/D/F + Ctrl | Changed: WASD + Shift and diamond (D-003, D-008) | INP-010–027 |
| §7.1.2 keyboard + mouse | Later (D-009), details preserved | [10-later.md](10-later.md) |
| INPUT-001–004 | Changed with the above | INP-040, 020–022, 010–013 |
| INPUT-005–007 | Later | PRD-L03 |
| INPUT-008 remapping | Later; key test kept | PRD-L04, INP-028 |
| INPUT-009, 010 | Kept | INP-022, 042, GAME-070 |
| §8 arithmetic | Kept; single-operation level 3 and whole numbers defined | MATH-010–013 |
| §8.2 conversions | Changed: unit list and pairs made consistent; exact factors | MATH-020–024 |
| §8.3 quick start | Kept | MATH-001–005 |
| §9 localization, categories | Kept | L10N, CNT-030–032 |
| §10 format | Changed: prompts and answers may have text and image; `cover` added; `X` accepted; SVG and AVIF allowed, HEIC converted | CNT-010–025 |
| §11.1 admin | Changed: renamed Studio, form editor first (D-011) | [11-studio.md](11-studio.md): STU-001–010, 050–056 |
| §11.1 Excel template | Changed: CSV (D-005) | STU-030–032 |
| §11.2 persistence | Kept; added conflicts, full backup | STU-020–026 |
| §11.3 AI builder | Kept; tolerates code fences | STU-040–045 |
| §12 validation | Kept; limits added | CNT-040–044, 023 |
| §13 sound | Kept | UX-013, 014 |
| §14 sketches | Dropped: superseded by Phase 2 design | |
| §15 AT-01–03 | Kept | AC-01–03 |
| AT-04, 05 | Kept | AC-20, 19 |
| AT-06, 07 | Changed with pause | AC-12, 13 |
| AT-08, 09 | Kept | AC-17, 31 |
| AT-10–12 | Kept | AC-45, 46, 38 |
| AT-13–15 | Kept | AC-39, 41 |
| AT-16, 17 | Kept | AC-48, 32 |
| AT-18 | Later | PRD-L02 |
| AT-19, 20, 21–23 | Kept | AC-18, 10, 35–37 |
| AT-24–26 | Kept | AC-33, 34, 11 |
| AT-27–31 | Changed with the diamond | AC-22–26 |
| AT-32–34, 36 | Later | PRD-L03 |
| AT-35 | Changed | AC-30 |
| §16 guidance | Kept, except build order: UX first, every step with a testable UI | PRD-010, GAME-020, PLT-003, 004 |
| §17 validations | Kept as open points; dual-window checks in later features | [../TODO.md](../TODO.md), GAME-093 |

## Mockups

| Idea | Result |
|---|---|
| Two slanted bars mark, blue accent, light menus and dark match | Kept as direction; both themes everywhere (UX-002, 004) |
| Header items Quizzes, Play, Create, My Quizzes, Admin, Settings | Changed: Play and Studio, plus Settings sheet |
| Grid/list toggle | Dropped: little value |
| Version label in header | Dropped: belongs in About |
| Launch dialog with controls strip | Changed: controls shown on Ready |
| Difficulty, round and time steppers; collapsed sections | Kept (SCR-020–023) |
| Side-by-side result with central answer | Changed: each panel is self-contained, which works when rotated |
| A–D letters on answers | Dropped: positions differ per player and letters mislead |
| "Try harder next time!" | Changed: kind messages only (GAME-080) |
| Admin editor toolbar with bold, links, code | Dropped: the format has no rich text |
| Storage meter, "Not backed up", auto-saved, validation list, AI panel | Kept (STU) |
| Dual-monitor setup screen | Later (PRD-L02) |
| Mascot character sheet | Kept (D-026, D-028, UX-017, 018); sheet in `docs/design/assets/` |
| "24 questions" for Hungarian counties | Corrected: there are 19 counties, so the quiz needs other question forms to reach 30 (CNT-051) |
