---
name: static-web-platform
description: GitHub Pages and browser platform constraints. Use for hosting, deployment, Service Worker/offline, storage, paths, fullscreen, multi-window sync, file import/export or any new browser API.
---

# Static web platform

## GitHub Pages

- A project site is served from `/<repo>/`. Use relative URLs everywhere, including the manifest, Service Worker registration and `import` specifiers. Never start a path with `/`.
- Use hash routing. Deep links then need no server rewrites.
- Keep a `.nojekyll` file at the published root.
- No custom HTTP headers. Set CSP with a `<meta>` tag. Anything needing COOP/COEP is unavailable.
- Limits: published site up to 1 GB, soft bandwidth 100 GB/month. Re-check the GitHub docs before relying on a limit.
- The origin `<user>.github.io` is shared by all of the user's project sites. Prefix IndexedDB names, cache names, `localStorage` keys and `BroadcastChannel` names with `fiftyfifty:`.

## Offline

- Versioned cache with an explicit precache list. A test must fail if a shipped file is missing from it.
- Delete only our own old caches. Never activate an update during a match.
- Network-independent after the first successful visit. Test it offline.

## Browser APIs

- Feature-detect; never sniff the user agent. Every enhancement has a working fallback.
- Fullscreen needs a user gesture, can fail, and is limited on iPhone.
- Audio starts only after a user gesture.
- IndexedDB can be evicted. Export is the only backup.
- No monitor detection. The second window is opened by the user and moved by hand.
- A background window has throttled timers. Derive time from monotonic timestamps, not from tick counts. `performance.now()` origins differ between windows, so normalize before comparing.
- ZIP: implement in-house; use `DecompressionStream('deflate-raw')` for compressed entries and enforce size and path limits.
- CSV: accept `,` and `;` (Hungarian Excel), quoted multiline fields and a UTF-8 BOM. Export with a BOM. Neutralize cells starting with `= + - @`.

## Security

Imported content is untrusted. Render with `textContent`, never `innerHTML`. No `eval`, no remote assets. Show imported SVG only through `<img>`, never inline, and reject scripts and external references.
