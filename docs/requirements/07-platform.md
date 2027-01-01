# Platform and quality

## Hosting and code

| ID | P | Requirement |
|---|---|---|
| PLT-001 | M | Vanilla HTML, CSS and JavaScript ES modules, no build step, no runtime packages, no external fonts, scripts, images or services. |
| PLT-002 | M | Runs on a GitHub Pages project subpath over HTTPS and on localhost. `file://` is not supported and shows a static explanation. |
| PLT-003 | M | Logic for scoring, timing, math, parsing and validation is independent of the DOM, receives clock and randomness as inputs, and is covered by tests. |
| PLT-004 | M | Automated tests cover the acceptance scenarios where practical, including the First and sudden-death timing boundaries, conversion math, duplicate answers, accented text, ZIP round trip, and missing or unused translation keys. |
| PLT-005 | M | All paths are relative, routing uses the URL hash, and the published root contains `.nojekyll`. |

## Supported browsers

| ID | P | Requirement |
|---|---|---|
| PLT-010 | M | The latest two major versions of Chrome, Edge, Firefox and Safari on desktop, Safari on iOS and Chrome on Android. |
| PLT-011 | M | Features are detected, never guessed from the user agent. Anything not in every supported browser is an enhancement with a fallback. |
| PLT-012 | M | An unsupported browser or disabled JavaScript shows a static message. |

## Offline and updates

| ID | P | Requirement |
|---|---|---|
| PLT-020 | M | After one successful online visit, the app and all built-in quizzes work with no network. |
| PLT-021 | M | A versioned Service Worker caches a complete list of shipped files; a test fails if one is missing. |
| PLT-025 | M | Help states that browsers can delete stored data, Safari also after a period without use, so the app may need to be online again and unexported quizzes can be lost. |
| PLT-022 | M | A new version is announced outside matches and applied when the user agrees or on the next start. |
| PLT-023 | M | Updates never change user data; only the app's own old caches are removed. |
| PLT-024 | S | Installable as a web app, which also gives a fullscreen-like view on iPhone. Installing is never required. An installed app can have separate storage (as on iOS), so the user is told to export quizzes first. |

## Storage

| ID | P | Requirement |
|---|---|---|
| PLT-030 | M | User quizzes and images are stored in IndexedDB, apart from the app cache. Preferences are stored locally. |
| PLT-031 | M | Stored data has a version and is migrated, never silently discarded. |
| PLT-032 | M | All storage names are prefixed `fiftyfifty:`, as the origin can be shared with other sites. |
| PLT-033 | M | Full or blocked storage is reported with a way to export; play with built-ins still works. |
| PLT-034 | S | Persistent storage is requested once the user has their own content. |

## Performance

Measured on a mid-range phone. Budgets are *initial*.

| ID | P | Requirement |
|---|---|---|
| PLT-040 | M | Visual response to an answer press by the next frame, within 50 ms. |
| PLT-041 | M | No layout shift and no task over 50 ms during a live question. |
| PLT-042 | M | First load is usable within 2 s on a 4G connection; later loads within 1 s. |
| PLT-043 | M | Code and styles under 300 KB uncompressed; complete offline package under 5 MB. |

## Security and privacy

| ID | P | Requirement |
|---|---|---|
| PLT-050 | M | Imported content is untrusted: shown as text only, never run or inserted as HTML. |
| PLT-051 | M | A Content Security Policy in a `<meta>` tag allows only the app's own resources (plus local image data). |
| PLT-052 | M | Archive import enforces the size, count and path limits while unpacking. |
| PLT-053 | M | No analytics, cookies, tracking or network requests beyond loading the app. |
