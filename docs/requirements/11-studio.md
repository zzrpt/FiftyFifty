# Studio

Where quizzes and categories are managed (the input's "Admin"). The quiz format and validation rules are in [05-content.md](05-content.md). Everything is local to this browser, so there is no login and no administrator role.

## Screens

| Screen | Purpose |
|---|---|
| Quiz list | Find, create, import, export and manage quizzes |
| Quiz editor | Quiz details, cover and question list; Markdown view |
| Question editor | One question with its answers, images and explanation |
| Preview and findings | Player view and validation results |
| Import summary | Review before saving, resolve conflicts |
| AI prompt | Settings, copy, paste the result |
| Categories | Custom categories and translations |

## Quizzes

| ID | P | Requirement |
|---|---|---|
| STU-001 | M | List, search, create, edit, duplicate, delete, preview, validate, import, export and play quizzes. |
| STU-002 | M | Delete can be undone. Built-in quizzes are read-only and can be duplicated. |
| STU-004 | M | A Markdown view shows and accepts the same quiz. Switching views loses no supported data; unsupported text is reported before it is discarded. A new quiz can start from a valid example. |
| STU-005 | M | Edits are saved automatically, with a visible status. A quiz with errors is kept as a draft and cannot be played. |
| STU-007 | M | Studio works one-handed on a phone (list → editor → preview, validation and AI prompt) and uses side panes on large screens. |
| STU-008 | M | Custom categories and their translations can be managed. |
| STU-009 | S | Shows how much device storage is used. |

## Editing

| ID | P | Requirement |
|---|---|---|
| STU-003 | M | The main editor is a form: quiz details, a question list and a question editor with text and image for the question and for each of 4–6 answers, correct-answer choice, difficulty and explanation. |
| STU-006 | M | A preview shows a question as a player panel at phone size. |
| STU-010 | M | The editor shows short writing guidance: compact, consistent text that reads quickly on small and rotated screens. |
| STU-050 | M | Questions can be added, duplicated and deleted; deletion can be undone. |
| STU-051 | M | The question list shows number, start of the question, difficulty and findings. |
| STU-052 | S | The question list can be searched and filtered by difficulty and findings. |
| STU-053 | M | The question editor moves to the previous or next question without returning to the list. |
| STU-054 | M | An image can be added (file or camera picker, also drag and drop on desktop), replaced and removed, with its alt text entered beside it. |
| STU-055 | M | Photos added in the editor are turned upright, scaled down to fit the limits and re-encoded, which removes metadata such as location. The user is told. |
| STU-056 | M | A quiz cover image can be set and removed. |

## Import and export

| ID | P | Requirement |
|---|---|---|
| STU-020 | M | Import `.md`, `.zip` or `.csv` by file picker, and by drag and drop on desktop. |
| STU-021 | M | Import shows a summary and findings before anything is saved. |
| STU-022 | M | If the ID already exists: Replace, Keep both or Cancel. A built-in can only be kept alongside. |
| STU-023 | M | Export gives `.md` for text-only quizzes and `.zip` with images. Re-import restores IDs, answers, explanations, category names and images. Export is an ordinary download; direct file saving is only an enhancement. |
| STU-024 | M | Each user quiz shows "Not backed up" until exported, and again after changes. |
| STU-025 | S | Export all quizzes in one file and restore from it. |
| STU-026 | S | Offer the system share sheet for exports where supported. |

### CSV

| ID | P | Requirement |
|---|---|---|
| STU-030 | M | Downloadable template with a sample row: `id, difficulty, question, answer1 … answer6, correct (1–6), explanation`. Text only. |
| STU-031 | M | Quiz details are entered in the app. Comma and semicolon separators, quoted line breaks and a UTF-8 BOM are accepted. |
| STU-032 | M | Errors name the row and column. The template is written with a UTF-8 BOM so spreadsheets show accents correctly. |

## AI prompt

No AI runs in the app. Flow: choose settings → copy prompt → use any AI tool → paste result → validate → review → save.

| ID | P | Requirement |
|---|---|---|
| STU-040 | M | Settings: topic, content language, question count, difficulty, answer count, explanations, and any image files the author will supply. |
| STU-041 | M | The prompt contains the chosen settings, the format rules and a valid example, asks for Markdown only without a code fence or commentary, and reminds that facts must be checked by the user. |
| STU-042 | M | It asks for short clear questions, concise answers of similar length, consistent terms, one unambiguous correct answer, no length giveaways, no position-dependent answers, brief explanations, no hints, no remote images and no image file names other than those the author listed. |
| STU-043 | M | It lists existing category IDs and asks for a default name for any new one. |
| STU-044 | M | The prompt is generated from the same definitions as the validator, so they cannot drift apart. |
| STU-045 | M | Pasted text wrapped in code fences or with surrounding commentary is cleaned up, with the change shown. |
