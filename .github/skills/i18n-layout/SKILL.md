---
name: i18n-layout
description: Localization and text-length resilience. Use when adding user-facing strings or building any control, card or layout whose size depends on text.
---

# Localization and text fit

Prevent overflow by construction; do not patch it per language.

## Strings

- All UI text comes from dictionaries with stable keys. English is the fallback; Hungarian ships too.
- Whole sentences with named placeholders, never concatenation. Plurals and numbers via `Intl.PluralRules` and `Intl.NumberFormat`.
- UI language and quiz content language are independent. Set `lang` on each accordingly, so hyphenation and screen readers work.

## Layout

- No fixed widths or heights on text containers; use `min-*`, grid and flex with `min-width: 0`.
- Labels may wrap to two lines. Never truncate actions, questions or answers. Only catalog titles may clamp.
- Segmented controls and button rows must reflow or stack when labels do not fit.
- `overflow-wrap: anywhere` as a last resort for long words; `hyphens: auto` for prose.
- Icon-only buttons only for universal symbols, with an accessible name.
- Use logical properties (`margin-inline`, `padding-block`).
- Text fitting for questions and answers steps through type tokens down to the readable minimum, and gives both players the same size.

## Verify

- Test with a pseudo-locale (accented, about 40% longer, short labels doubled) and with Hungarian, at 320 px and 200% text size.
- A test fails on missing or unused keys.
