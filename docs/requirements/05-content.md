# Content

## Data model

- **Quiz:** `formatVersion`, `id`, `title`, `language`, `categoryId`, `description?`, `cover?`, `questions`, `assets`.
- **Question:** `id`, `difficulty`, `prompt {text?, image?, alt?}` (at least one of text or image), `answers[]`, `correctAnswerId`, `explanation?`.
- **Answer:** `id`, `content {text?, image?, alt?}` (at least one of text or image).

| ID | P | Requirement |
|---|---|---|
| CNT-001 | M | Every source produces this model. The game reads only validated model data. |
| CNT-002 | M | Answer IDs are derived from the question ID and the authored order, never from shuffled position. |
| CNT-003 | M | The question count is derived, not declared. |

## Markdown format `fiftyfifty/1`

One UTF-8 `.md` file per quiz. With images, a `.zip` holding `quiz.md` and `images/`.

```markdown
# Magyar vármegyék és vármegyeszékhelyek
format: fiftyfifty/1
id: magyar-varmegyek
language: hu
category: geography
description: Magyarország vármegyéi és vármegyeszékhelyei.

---

## Q001
difficulty: 1

Mi Bács-Kiskun vármegye székhelye?

- [ ] Baja
- [x] Kecskemét
- [ ] Kalocsa
- [ ] Kiskunfélegyháza

> Kecskemét szecessziós épületeiről is ismert.

---

## Q002
difficulty: 2

Which flag is this?

![A red, white and green horizontal tricolour](images/flag.png)

- [x] Hungary
- [ ] Italy
- [ ] Bulgaria
- [ ] Iran
```

Answers use the same list for images, with or without text:

```markdown
Choose the flag of Argentina.

- [x] ![Light blue and white stripes with a sun](images/ar.png)
- [ ] ![Blue, white and red vertical stripes](images/fr.png)
- [ ] ![Green, white and red vertical stripes](images/it.png)
- [ ] ![Red cross on white](images/en.png)
```

With text: `- [x] ![A three-sided shape](images/triangle.png) Triangle`.

| ID | P | Rule |
|---|---|---|
| CNT-010 | M | The first non-empty line is `# ` and the title. |
| CNT-011 | M | `key: value` lines follow until the first `---`. Required: `format`, `id`, `language`, `category`. Optional: `description`, `cover`, `category-name`, `category-name-<lang>`. |
| CNT-012 | M | `format` is exactly `fiftyfifty/1`. `id` and `category` are lowercase slugs (letters, digits, hyphens). `language` is a valid language code. Keys are case-sensitive. |
| CNT-013 | M | Each question starts with `## ` and a unique ID, followed by `difficulty: 1`, `2` or `3`. |
| CNT-014 | M | The prompt is plain text lines, one image, or text plus one image. |
| CNT-015 | M | 4–6 consecutive `- [ ]` / `- [x]` items (`X` also accepted), each plain text, one image, or one image followed by text. Exactly one is marked. |
| CNT-016 | M | Optional explanation: consecutive `> ` lines after the answers, plain text. There is no hint field. |
| CNT-017 | M | `---` on its own line, preceded by a blank line, separates questions. Blank lines between blocks, and LF or CRLF, are accepted. UTF-8, including all accented letters. |
| CNT-018 | M | Unknown metadata gives a warning; unsupported structure gives an error. HTML, scripts, remote URLs and tables are not supported. Text is shown literally. |

## Images

| ID | P | Requirement |
|---|---|---|
| CNT-020 | M | PNG, JPEG, WebP, AVIF and SVG are stored, recognised by file content. An image this browser cannot decode is an error that says so. |
| CNT-024 | M | SVG is shown only as an image (`<img>`), never inlined into the page. It needs a `viewBox` or size. Scripts, event handlers, embedded HTML or external references are errors. |
| CNT-025 | S | HEIC/HEIF is never stored. Where the browser can decode it, it is converted to JPEG on adding or import and references are updated; elsewhere the user is told to provide a JPEG. |
| CNT-021 | M | Alt text is required. It is not shown during play, so it cannot give the answer away. |
| CNT-022 | M | Relative paths inside the package only. Traversal, remote URLs and missing or damaged files are errors. |
| CNT-023 | M | Limits (*initial*): 2 MB and 4096 px per side per image; 25 MB unpacked and 500 files per package; 1 MB of Markdown; 1000 questions. |

## Categories

| ID | P | Requirement |
|---|---|---|
| CNT-030 | M | Built-in categories with stable IDs and translated names (English / Hungarian): `geography` Geography / Földrajz, `history` History / Történelem, `science` Science / Természettudomány, `mathematics` Mathematics / Matematika, `languages` Languages / Nyelvek, `general` General Knowledge / Általános műveltség. |
| CNT-031 | M | Custom categories have a stable ID, a default name and optional translations. A missing translation falls back to the default name. |
| CNT-032 | M | An import never overwrites an existing category. A new one is proposed and confirmed by the user. |

## Validation

| Severity | Effect | Examples |
|---|---|---|
| Error | Cannot be played | Wrong format, missing field, duplicate question ID, not exactly one correct answer, fewer than 4 or more than 6 answers, duplicate answers, missing or unsafe image, limit exceeded |
| Warning | Playable | Long text, very uneven answer lengths, unknown category, missing category translation, answers differing only in letter case, fewer than 10 questions |
| Suggestion | Playable | No explanation, wordy explanation, uneven difficulty, no cover |

Text thresholds are *initial* and checked against real layouts.

| Text | Recommended | Warn above |
|---|---|---|
| Question | 100 | 120 characters |
| Answer | 40 | 50 |
| Explanation | 180 | 300 |

| ID | P | Requirement |
|---|---|---|
| CNT-040 | M | Each finding names the question, the severity and the reason, and jumps to the place. |
| CNT-041 | M | Duplicate detection ignores extra whitespace and Unicode form differences. |
| CNT-042 | M | The app states that it checks structure, not truth; facts need human review. |
| CNT-043 | M | Answers that depend on position ("all of the above") are discouraged in guidance, since order is shuffled. |
| CNT-044 | S | Warn when a question does not fit the minimum playable size. |

## Built-in quizzes

| ID | P | Requirement |
|---|---|---|
| CNT-050 | M | Ship at least: Hungarian counties and county seats (hu), European capitals (en), Hungarian kings (hu), everyday science (en). |
| CNT-051 | M | Each has at least 30 questions, at least 10 per level, so any difficulty fills a default match. |
| CNT-052 | M | Facts are reviewed by the product owner. Images are self-made or openly licensed, with credits. |
| CNT-053 | M | Built-ins use the same format and validator as user quizzes. |
