# Gameplay

## Match settings

| Setting | Default | Range |
|---|---|---|
| Rounds | 10 | 1 to the number of eligible questions, at most 100 |
| Question time | 15 s | 5–60 s |
| Answers shown | 4 | 4, 5, 6 or all |
| Difficulty | Quiz: Mixed. Math: level 2 | 1, 2, 3 or Mixed |
| Fast-answer limit | 3 s | 1 s up to the question time |
| Shared pauses | 1 | 0–10 |
| Result time | Automatic | Automatic, 3, 5, 10 s |
| Explanations | On | On, off |
| Fullscreen | On | On, off (UX-020) |
| Player names | Player 1, Player 2 | Optional, up to 16 characters |
| Sound | On | Mute and volume |

| ID | P | Requirement |
|---|---|---|
| GAME-001 | M | Every setting has a default, so a match can start without opening any of them. |
| GAME-002 | M | If fewer questions are eligible than rounds requested, the round count is reduced and the user is told before starting. |
| GAME-003 | M | With no eligible question, Start is disabled and says why and what to change. |
| GAME-004 | M | Settings are remembered on the device and can be reset to defaults. |
| GAME-005 | M | Mixed draws from all three levels at random. Quiz questions are drawn from the whole quiz; Math Duel picks a level for each round. A single chosen level never includes questions from other levels. |

## Question selection

| ID | P | Requirement |
|---|---|---|
| GAME-010 | M | Questions are drawn at random without repetition within a match. |
| GAME-011 | S | Across matches, questions not seen recently on this device are preferred. |
| GAME-012 | M | If a question has more answers than "answers shown", use the correct one plus random wrong ones. Both players get the same set. |
| GAME-013 | M | If a question has fewer answers than "answers shown", show all it has. |
| GAME-014 | M | Each player's answer order is shuffled independently every round and stays fixed during the round. Scoring uses answer identity, never position. |

## Match flow

```
Catalog → Launch → Ready → Countdown → [ Question → Result ] × rounds → Final
                                            │            └→ Pause → Ready → Countdown
                                            └ tie after last round → Sudden death → Final
```

| ID | P | Requirement |
|---|---|---|
| GAME-020 | M | One explicit state machine controls the match. Screens only display its state. |
| GAME-021 | M | Both players confirm Ready by holding for 500 ms (*initial*). Releasing early cancels. Ready is needed at match start, after a pause or interruption, and before each sudden-death question, not between normal rounds. |
| GAME-022 | M | After Ready, a shared 3-2-1 countdown runs. |
| GAME-023 | M | Between normal rounds, the result countdown leads straight into the next question; its last 3 seconds are shown as 3-2-1. There is no separate round cue. |
| GAME-024 | M | All images of a question are loaded and decoded before it is revealed. |
| GAME-025 | M | Question and answers appear in both panels in the same frame. The clock starts and input is accepted from that moment. |
| GAME-026 | M | Input made or held from before the reveal is ignored. |
| GAME-027 | M | Each player commits at most once per round. A committed answer is locked. |
| GAME-028 | M | After committing, the choice is hidden: within 150 ms the highlight and pressed state fade, all answers in that panel recede to the same dimmed state and an "Answer locked" mark appears over them. Nothing moves, and the transition is identical whatever was chosen. The choice reappears on the result screen. |
| GAME-029 | M | The round ends when both have committed or time expires. A commit at or before the deadline counts. No answer scores 0. |
| GAME-030 | M | Correctness is not revealed before the round ends. |

## Scoring

Response time runs from the reveal to the commit, measured from the input event's timestamp on a monotonic clock.

| Point | Awarded when |
|---|---|
| Correct | The committed answer is the correct one |
| Fast | Correct, and response time ≤ the fast-answer limit |
| First | Correct, and the opponent was not correct, or the opponent committed a correct answer more than 200 ms later |

| ID | P | Requirement |
|---|---|---|
| GAME-040 | M | Round points are the sum of the three, 0–3. A wrong or missing answer scores 0. There are no penalties. |
| GAME-041 | M | Two correct answers 200 ms apart or less earn no First point for either player. |
| GAME-042 | M | Scoring is a pure function, tested at 200 ms, at the fast limit and at the deadline. |
| GAME-043 | M | Countdown, question time and hold durations are derived from monotonic timestamps, never by counting timer ticks. |

## Round result

| ID | P | Requirement |
|---|---|---|
| GAME-050 | M | Each panel shows correct, incorrect or no answer (icon and text), points earned, total score and the correct answer. |
| GAME-051 | M | The explanation, if the question has one, is shown in both panels. |
| GAME-053 | M | Every result has a countdown to the next question, visible to both players beside the outcome and explanation. Automatic time is 4 s plus 50 ms per explanation character beyond 60, capped at 10 s (*initial*). |
| GAME-054 | M | The round advances early only when both players continue. After one does, their panel shows that it is waiting for the other. |
| GAME-059 | M | Nothing one player does stops or extends the countdown. Only a shared pause (GAME-060) or leaving (GAME-063) halts the match flow, apart from interruptions. The result screen has nothing to open or expand. |
| GAME-056 | M | Continue is accepted only after 600 ms and from a fresh press, so an answer press cannot skip the result. |
| GAME-057 | M | An unusually long explanation may scroll inside its own area. The countdown keeps running; the full text is also in the review (GAME-083). |
| GAME-058 | M | With explanations switched off, results do not show them. |

## Pause and leaving

A pause never freezes a visible question, so nobody gains thinking time.

| ID | P | Requirement |
|---|---|---|
| GAME-060 | M | Either player can request a pause by holding the pause control or key for 1 s, with visible progress; releasing early does nothing. The pause starts when the current round ends; during a result screen it starts at once. Until then both panels show "Pause after this round", and the same hold cancels it. It is not offered when no round follows. Further requests while one is pending never use extra allowance. |
| GAME-061 | M | Pauses come from one shared allowance, used when the pause starts. When none are left, the control is disabled and says so. |
| GAME-062 | M | The pause screen is a calm, sleep-like state showing scores, the round and pauses left, and no question. Resume needs Ready from both, then the countdown. |
| GAME-063 | M | Leave match is requested like a pause (without using the allowance), takes effect after the round and asks for confirmation. The system Back action does the same. |

## Interruptions

An interruption is: the app is hidden or loses keyboard focus in keyboard play, the screen drops below the minimum requirement, or the layout cannot be kept after rotation.

| ID | P | Requirement |
|---|---|---|
| GAME-070 | M | An interruption during an unresolved round voids it: no points, answers discarded, and a new question replaces it. The voided question is not asked again while others remain. |
| GAME-071 | M | A resolved round is never voided. |
| GAME-072 | M | An interruption shows the pause screen with its reason and uses no allowance. |
| GAME-073 | M | A match is never saved. Reloading or closing discards it; the browser's leave warning is requested where supported. |

## Final result

| ID | P | Requirement |
|---|---|---|
| GAME-080 | M | Celebrates the winner, shows both scores and gives the other player a kind or playful localized message, picked from a set. Never mocking. A tie is presented as its own result, with both players equal. |
| GAME-081 | M | Offers Rematch (same settings, both Ready again) and Choose another quiz. |
| GAME-082 | S | Shows per player: correct answers, average and fastest response time. |
| GAME-083 | M | Offers a round-by-round review: question, correct answer, explanation (if switched on), both chosen answers, response times and point breakdown. |

## Sudden death

Entered only when scores are level after the last round.

| ID | P | Requirement |
|---|---|---|
| GAME-090 | M | Only correctness and order count. There are no points. |
| GAME-091 | M | A new question is used. If none is left, an earlier one is reused, preferring the least recently asked and never the immediately previous one when there is a choice. |
| GAME-092 | M | A wrong answer never wins. The other player keeps the remaining time. |
| GAME-093 | M | The first correct commit wins. The winner is declared only after the 200 ms window has closed or both have committed. |
| GAME-094 | M | Two correct commits 200 ms apart or less: the same question is repeated with reshuffled answers, after Ready and countdown. |
| GAME-095 | M | No correct answer: a new question follows. |
| GAME-096 | M | After 3 undecided sudden-death attempts the match ends in a tie. Voided attempts do not count. A winner is never invented. |
| GAME-097 | M | Pause requests apply after the current attempt. Interruptions void the attempt. |
