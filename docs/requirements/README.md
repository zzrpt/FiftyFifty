# Requirements

Version 2.0, signed off on 2027-01-01. The canonical definition of what FiftyFifty Duel Quiz must do. It replaces the input specification and mockups.

| File | Content | IDs |
|---|---|---|
| [01-product.md](01-product.md) | Goal, principles, scope, glossary | `PRD` |
| [02-gameplay.md](02-gameplay.md) | Match flow, scoring, pause, sudden death | `GAME` |
| [03-layouts-input.md](03-layouts-input.md) | Play setups, devices, touch, keyboard, mouse | `LAY`, `INP` |
| [04-experience.md](04-experience.md) | Navigation, screens, visual design, motion, sound, accessibility, languages | `SCR`, `UX`, `L10N` |
| [05-content.md](05-content.md) | Quiz format, images, categories, validation, built-in quizzes | `CNT` |
| [11-studio.md](11-studio.md) | Studio (admin): managing and editing, import/export, AI prompt | `STU` |
| [06-math.md](06-math.md) | Mathematics Duel | `MATH` |
| [07-platform.md](07-platform.md) | Hosting, offline, storage, performance, security | `PLT` |
| [08-acceptance.md](08-acceptance.md) | Acceptance scenarios | `AC` |
| [09-traceability.md](09-traceability.md) | Where every input item went | |
| [10-later.md](10-later.md) | Details of deferred features | `PRD-L` |

## Conventions

- Priority: **M** must be in v1, **S** should be in v1 and may slip with a recorded decision, **L** later.
- IDs are stable. Never reuse a removed ID.
- Each requirement is written to be testable. Scenarios in `08` cover the behaviour where a mistake is likely.
- Numbers marked *initial* are tuned in the prototype and then updated here.
- Changes are recorded in [../DECISIONS.md](../DECISIONS.md).
