# Mathematics Duel

Generated questions that use the same rounds, scoring, pause, sudden death and result screens as quizzes.

## Settings

| ID | P | Requirement |
|---|---|---|
| MATH-001 | M | Default: level 2, arithmetic with all four operations, conversions off. Common match defaults apply. |
| MATH-002 | M | Customize: operations `+ − × ÷` and conversion categories. |
| MATH-003 | M | Advanced: number ranges, negative and decimal arithmetic, conversion pairs and directions, precision, difficulty per category. |
| MATH-004 | M | At least one generator must be enabled; otherwise Start is disabled with the reason. Defaults can be restored. |
| MATH-005 | M | If arithmetic and conversions are both on, each round picks either with equal chance, then evenly among the enabled kinds. |
| MATH-006 | M | The match difficulty applies to every category unless Advanced overrides it for that category. Basic play never requires choosing pairs or directions. |

## Arithmetic

Ranges are *initial* defaults.

| Level | Content | Examples |
|---|---|---|
| 1 | One operation. `+ −` operands 1–20; `×` up to 5×5; simple exact `÷` | `8 + 7`, `6 × 4`, `20 ÷ 5` |
| 2 | One operation. `+ −` 1–100; `×` up to 12×12; larger exact `÷` | `87 − 39`, `144 ÷ 12` |
| 3 | Two or three operations with precedence and parentheses. `+ −` up to 1000; `×` up to 25×25 | `(18 + 7) × 4`, `120 − 8 × 9` |

| ID | P | Requirement |
|---|---|---|
| MATH-010 | M | By default all operands, intermediate values and results are whole and not negative, and division is exact. |
| MATH-011 | M | At level 3 with only one operation enabled, expressions chain that operation. |
| MATH-012 | M | No expression repeats in a match; `a + b` and `b + a` count as the same. |
| MATH-013 | M | Calculations are exact (no floating-point artefacts). |

## Conversions

| Category | Units | Default pairs (both directions) |
|---|---|---|
| Temperature | °C, °F, K | °C–°F, °C–K |
| Length | mm, cm, m, km, in, ft, mi | mm–cm, cm–m, m–km, in–cm |
| Volume | mL, L, m³, US gal | mL–L, L–m³ |
| Mass | mg, g, kg, t, oz, lb | g–kg, kg–lb |
| Area | cm², m², km², ha | cm²–m², m²–km² |

Other pairs within a category can be enabled in Advanced.

Exact factors: 1 in = 2.54 cm; 1 ft = 0.3048 m; 1 mi = 1609.344 m; 1 US gal = 3.785411784 L; 1 lb = 453.59237 g; 1 oz = 28.349523125 g; K = °C + 273.15; °F = °C × 9/5 + 32.

| ID | P | Requirement |
|---|---|---|
| MATH-020 | M | Each direction can be enabled separately. |
| MATH-021 | M | Level 1 uses metric powers of ten and °C–K with easy numbers; level 2 larger and decimal values; level 3 non-trivial factors. A pair needing a higher level than chosen uses its easiest values, and this is shown in Advanced. |
| MATH-022 | M | Up to 2 decimals by default (0–4), rounded once, half away from zero. |
| MATH-023 | M | No temperature below absolute zero. Negative °C and °F are allowed regardless of the arithmetic setting. |
| MATH-024 | M | Units appear in the question and in every answer. |
| MATH-025 | M | Source values are chosen to give meaningful, learnable answers, not arbitrary long decimals. |

## Answers and presentation

| ID | P | Requirement |
|---|---|---|
| MATH-030 | M | Wrong answers come from realistic mistakes (near miss, digit swap, factor of ten, wrong operation or precedence, missed offset), with the same unit, format and rough size as the correct one. |
| MATH-031 | M | All answers are numerically distinct after rounding, and exactly one is correct. |
| MATH-032 | M | Numbers and operator symbols follow the interface language: Hungarian `2,5` with `·` and `:`, English `2.5` with `×` and `÷`. |
| MATH-033 | S | The result screen can show the worked solution or conversion formula. |
| MATH-034 | M | Generators are pure and accept a random source, so results are reproducible in tests. |
