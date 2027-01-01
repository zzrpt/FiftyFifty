# Acceptance scenarios

| ID | Scenario | Expected | Covers |
|---|---|---|---|
| AC-01 | Both commit the same correct answer | Both accepted and judged by answer identity | GAME-014 |
| AC-02 | Correct answers 150 ms or exactly 200 ms apart | Neither gets First | GAME-041 |
| AC-03 | Correct answers 250 ms apart | Only the earlier gets First | GAME-040 |
| AC-04 | Only one player is correct, late in the round | Gets Correct and First, not Fast | GAME-040 |
| AC-05 | Commit at exactly 3.0 s | Gets Fast | GAME-040 |
| AC-06 | A key or finger is held since before the reveal | Ignored until a fresh press | GAME-026 |
| AC-07 | One player commits | All answers in the panel look the same; the choice cannot be told | GAME-028 |
| AC-08 | Question with images on a slow first load | Revealed only when all are ready | GAME-024 |
| AC-09 | 6-answer question, answers shown 4 | Same 4 for both, correct one included | GAME-012 |
| AC-10 | 6 eligible questions, 10 rounds requested | Told before start; 6 rounds | GAME-002 |
| AC-11 | 300 questions, 20 rounds | 20 distinct questions | GAME-010 |
| AC-12 | Pause requested during a question | Round finishes and scores, then pause; one pause used | GAME-060 |
| AC-13 | Second pause with allowance 1 | Disabled with explanation | GAME-061 |
| AC-14 | App hidden mid-question, one player already committed | Round voided, new question, no pause used | GAME-070 |
| AC-15 | Window shrunk below minimum mid-question, then restored | Explanation, then Ready; round voided | GAME-072, LAY-007 |
| AC-16 | Back gesture during a question | Round continues, then leave confirmation | GAME-063 |
| AC-17 | Reload during a match | Warning where supported; match is gone | GAME-073 |
| AC-18 | One player taps Continue | Waits; both needed to skip | GAME-054 |
| AC-19 | Level scores; first sudden-death commit is wrong | Opponent keeps the remaining time; no winner yet | GAME-092 |
| AC-20 | Both correct within 200 ms in sudden death, events arriving in either order | Same question repeats reshuffled | GAME-093, GAME-094 |
| AC-21 | Third undecided sudden-death attempt | Match ends in a tie | GAME-096 |
| AC-22 | First `W` / `↑` with four answers | Top answer highlighted, nothing committed | INP-010 |
| AC-23 | Each of four answers by keyboard | One direction and one commit each | INP-010 |
| AC-24 | Six answers, first key of each direction | Enters as defined | INP-012 |
| AC-25 | Down from the bottom row of a grid | Wraps to the top | INP-013 |
| AC-26 | Commit with no highlight | Nothing committed, hint shown | INP-021 |
| AC-27 | Both players press keys or touch at once | Both registered | INP-002, INP-022 |
| AC-28 | Finger slides off an answer before release | Nothing committed | INP-001 |
| AC-29 | Mouse click on an answer in a match | Nothing committed | INP-030 |
| AC-30 | First use of a setup | Controls shown on Ready | INP-040 |
| AC-31 | English interface, Hungarian quiz | Interface English; content Hungarian in both panels | L10N-002 |
| AC-32 | Pseudo-locale and 200% text at 320 px | No clipping or page-level horizontal scroll outside a match | L10N-004, UX-030 |
| AC-33 | Portrait phone, fresh visit | Start duel visible; no name or orientation step | SCR-020 |
| AC-34 | Result screen on a phone | Outcome, points, answer, explanation and countdown visible; nothing to expand | GAME-053, GAME-059 |
| AC-35 | Leave a match in fullscreen | Catalog stays fullscreen | UX-021 |
| AC-36 | User exits fullscreen | Discreet way back | UX-022 |
| AC-37 | iPhone without fullscreen | Playable | UX-023 |
| AC-38 | Markdown with two marked answers | Cannot be played; finding jumps to the question | CNT-040 |
| AC-39 | 200-character question | Warning; preview stays readable | CNT-044, LAY-005 |
| AC-40 | Question with both text and image | Imports and plays | CNT-014 |
| AC-41 | ZIP with image answers exported and imported into a fresh browser | Identical quiz, images and category names | STU-023 |
| AC-42 | ZIP with `../` path or beyond limits | Rejected with reason, nothing saved | PLT-052 |
| AC-43 | AI output wrapped in code fences | Cleaned and imported | STU-045 |
| AC-44 | Hungarian CSV with semicolons and accents | Imports correctly | STU-031 |
| AC-45 | Level 3 mixed expression | Correct precedence; one correct option | MATH-031 |
| AC-46 | Only °C → K enabled | No other conversion appears | MATH-020 |
| AC-47 | Hungarian interface, decimal answer | Decimal comma | MATH-032 |
| AC-48 | Offline after first visit | App and built-in quiz play | PLT-020 |
| AC-49 | New version deployed during a match | No interruption; announced afterwards | PLT-022 |
| AC-50 | Served from a project subpath | All files load, including offline | PLT-002 |
| AC-51 | Pause control or key released after 0.5 s | No pause requested | GAME-060 |
| AC-52 | Image answers with different shapes | Shown whole in equal boxes | LAY-011 |
| AC-53 | Mixed difficulty | Questions from all levels can appear | GAME-005 |
| AC-54 | First visit with a Hungarian browser | Interface is Hungarian | L10N-001 |
| AC-55 | First visit with only untranslated browser languages | Interface is English | L10N-001 |
| AC-56 | English chosen on a Hungarian browser, then reload and settings reset | Stays English | L10N-006 |
| AC-57 | Unusually long explanation on a phone | Scrolls inside its area; countdown continues; full text in review | GAME-057 |
| AC-58 | Explanations switched off | Results show none | GAME-058 |
| AC-59 | Window loses focus while a key or finger is held | Hold is cancelled; nothing stays pressed | INP-006 |
| AC-60 | One player touches or presses keys on the result screen without both continuing | Next question starts when the countdown ends | GAME-059 |
| AC-61 | Match ends | Each round can be reviewed with both answers, times and points | GAME-083 |
| AC-62 | Launch on a phone, portrait or landscape | Side by side touch is unavailable with the reason; landscape asks to rotate | LAY-014, LAY-015 |
| AC-63 | SVG flag, and an SVG containing a script | Flag plays; the other is rejected | CNT-024 |
| AC-64 | HEIC image imported | Converted to JPEG, or explained where it cannot be | CNT-025 |
| AC-65 | Question deleted in Studio, then undone | Question returns unchanged | STU-050 |
| AC-66 | Large photo with location data added | Scaled down, upright, metadata gone | STU-055 |
