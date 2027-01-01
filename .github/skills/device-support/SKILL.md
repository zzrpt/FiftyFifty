---
name: device-support
description: Minimum device requirements and fallback messages. Use when a feature or screen needs a minimum viewport size, input method, orientation or browser capability, or when something is unavailable on a device.
---

# Device support and fallbacks

A user is never left with a broken, clipped or silently disabled screen. They learn what is not possible here, why, and what to do.

## Requirements

- Each feature declares what it needs in one shared place: viewport size, input, capabilities. No scattered checks.
- Measure the available CSS px viewport (width and height, after safe areas and browser bars), not physical resolution or device names.
- Derive minimums from content fit: readable type, 44 px targets, longest supported text, both players. Record the values in `docs/DECISIONS.md`.
- Require as little as possible, and per feature. Playing may need more than browsing.

## Fallback message

- Says what is unavailable, the reason in plain words, and the best next step: rotate, enter fullscreen, enlarge the window, reduce zoom, connect a keyboard, use another device or browser.
- Offers only steps that can work on this device.
- Lists what still works and links to it.
- Shows before the user invests effort: at the entry point, not after Start.
- One reusable component, translated, accessible, and itself fitting the smallest screen.
- Re-evaluates on resize, rotation, zoom and fullscreen change, and clears itself without a reload.

## Cases

| Case | Behaviour |
|---|---|
| Rotation or resizing would fix it | Say so and continue automatically |
| Device can never meet it | Explain, and offer what does work |
| Optional feature missing (fullscreen, sound) | Small nonblocking note; never block play |
| Requirement lost during a match | Pause, void the unresolved round, keep the match state, use no pause allowance |
| App cannot start (no JavaScript, old browser, `file://`) | Static message in `index.html` that needs no modules |

## Verify

Test just below and just above every threshold, and a change during a live match.
