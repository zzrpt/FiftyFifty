# Product

## Goal

A fast, fair and good-looking quiz duel for two people sharing one device. Open, choose, duel, with no account, no server and no setup.

## Principles

| ID | Principle |
|---|---|
| PRD-001 | **Open, choose, duel.** Defaults are good enough to start at once. Everything else is optional and collapsed. |
| PRD-002 | **Fair by construction.** Same question, same choices, same clock, same effort to answer. Answer positions are shuffled per player. |
| PRD-003 | **Mobile first**, with layouts designed for how each device is held and shared. |
| PRD-004 | **Calm reading, dramatic moments.** It looks and feels like a game. While a question is read nothing competes with it; countdown, lock, scoring and victory are played up. |
| PRD-005 | **Never a dead end.** Anything unavailable is explained, with a next step. |
| PRD-006 | **The user owns the content.** Quizzes stay on the device and can always be exported. |
| PRD-007 | **One content model.** Form editor, Markdown, CSV and built-ins produce the same validated data. |

## Audience and context

Two people of any age, playing casually on a sofa, at a table or at a desk. Matches last a few minutes. Some users also write their own quizzes, for family, friends or a classroom.

## v1 scope

- Two local players on one device.
- Built-in, imported and self-written quizzes; Mathematics Duel with unit conversions.
- Three play setups: facing (touch), side by side (touch, tablets), side by side (keyboard).
- English and Hungarian interface.
- Offline use after the first visit.
- Quiz Studio with form editor, Markdown view, validation, import/export and a copyable AI prompt.

## Later

Kept possible by the architecture, not built in v1. Details are in [10-later.md](10-later.md).

| ID | Item |
|---|---|
| PRD-L01 | Solo play against the computer (difficulty, response timing, scoring to be designed) |
| PRD-L02 | Two windows on two monitors |
| PRD-L03 | Keyboard and mouse facing each other, mouse hold-to-commit, swap-controls rematch |
| PRD-L04 | Key remapping |
| PRD-L05 | Gamepad support |
| PRD-L06 | `.xlsx` import |
| PRD-L07 | AI prompt that extends an existing quiz without repeating questions |
| PRD-L08 | Custom final-result messages |

## Out of scope

Online multiplayer, accounts, leaderboards, backend, cloud sync, in-app AI calls, automatic translation of quizzes, resuming a match after reload, alternative tiebreak modes, background music.

## Constraint for the future

- PRD-010 (M): The game engine receives player actions as intents and does not assume they come from a person or from this window. This keeps PRD-L01 and PRD-L02 possible.

## Glossary

| Term | Meaning |
|---|---|
| Quiz | A set of authored questions |
| Math Duel | Generated arithmetic and conversion questions |
| Match | One game between two players |
| Round | One question answered by both players |
| Commit | Locking an answer; it cannot be changed |
| Highlight | A keyboard player's uncommitted choice |
| Panel | One player's half of the screen |
| Play setup | How the two players share the device |
| Interruption | An unplanned event that stops a round |
| CSS px | Layout pixels, not physical screen pixels |
