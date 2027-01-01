# FiftyFifty

A duel quiz for two players on one device. Vanilla HTML, CSS and JavaScript; no build step, no runtime dependencies, nothing sent anywhere.

Play launches built-in quizzes; the UI lab (`#/lab`) also has a clickable duel prototype. Release 0.3 is in progress: see the [implementation plan](docs/IMPLEMENTATION_PLAN.md).

Quiz images can use PNG, JPEG, WebP, AVIF or SVG, subject to browser support. SVG currently supports static shapes, text, gradients, masks and local references; stylesheets and inline styles are not yet supported. Image paths are package-relative and may use Unicode or percent-encoded spaces.

## Run

Requires Node 22 or later.

```sh
npm start        # http://localhost:8080/FiftyFifty/ and the same on your local network
```

Use this server rather than VS Code Live Server: Live Server injects its reload script into SVG files, which the quiz image validator rejects. If a quiz reports that its images could not be loaded there, run `npm start` and open the address above instead.

Opening `index.html` as a file does not work. Devices on the local network use plain HTTP, where Service Workers are unavailable; use the published site to try those.

## Test

```sh
npm test         # logic, translations, contrast
npm install      # once, for the UI tests
npm run test:ui  # key flows in the installed Chrome
```

## Publish

Pushing to `main` runs the tests and publishes the app files to GitHub Pages. This needs Settings → Pages → Source → GitHub Actions, set once.

## Documentation

- [Status and handover](docs/STATUS.md)
- [Requirements](docs/requirements/README.md)
- [Decisions](docs/DECISIONS.md)
- [TODO and open points](docs/TODO.md)
