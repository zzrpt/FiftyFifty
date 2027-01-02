# FiftyFifty

A duel quiz for two players on one device. Vanilla HTML, CSS and JavaScript; no build step, no runtime dependencies, nothing sent anywhere.

Play has searchable quiz cards, category and content-language filters, and recently played quizzes. Filters and scroll position are kept when returning from a match or another screen; recent quizzes also survive reload. The UI lab (`#/lab`) has a clickable duel prototype. Release 0.5 Catalog is implemented, pending owner content review and publishing: see the [implementation plan](docs/IMPLEMENTATION_PLAN.md).

Four built-in quizzes each contain 30 questions, ten per difficulty: European Capitals and Everyday Science in English, Hungarian counties and county seats and Hungarian kings in Hungarian. Structure is checked automatically; facts and difficulty labels still need the product owner's review. Math Duel arrives in 0.6; importing and creating quizzes arrives with Studio in 0.8.

Quiz images can use PNG, JPEG, WebP, AVIF or SVG, subject to browser support. SVG currently supports static shapes, text, gradients, masks and local references; stylesheets and inline styles are not yet supported. Image paths are package-relative and may use Unicode or percent-encoded spaces.

## Run

Requires Node 22 or later.

```sh
npm start        # http://localhost:8080/FiftyFifty/ and the same on your local network
```

VS Code Live Server also works on its default port 5500. The workspace setting `liveServer.settings.useWebExt` prevents it from injecting reload scripts into SVG files, which the quiz image validator rejects. Stop and restart Live Server after opening this workspace to apply the setting. Without Live Server's browser extension, refresh manually after edits; no browser extension is needed to play. Prefer `npm start` when testing the GitHub Pages subpath.

Opening `index.html` as a file does not work. Devices on the local network use plain HTTP, where Service Workers are unavailable; use the published site to try those.

## Test

```sh
npm test         # logic, translations, contrast
npm install      # once, for the UI tests
npm run test:ui  # key flows in the installed Chrome; some also in WebKit (npx playwright install webkit)
```

## Publish

Pushing to `main` runs the tests and publishes the app files to GitHub Pages. This needs Settings → Pages → Source → GitHub Actions, set once.

CI uses a prebuilt image for browser system libraries and caches the Chromium and WebKit versions selected by `package-lock.json`. No Linux package installation runs during testing. Browser installation and UI tests each have a 3-minute limit; the test job has an 8-minute limit. A new push cancels outdated test runs, but never interrupts an active Pages deployment.

## Documentation

- [Status and handover](docs/STATUS.md)
- [Requirements](docs/requirements/README.md)
- [Decisions](docs/DECISIONS.md)
- [TODO and open points](docs/TODO.md)
