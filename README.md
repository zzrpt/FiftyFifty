# FiftyFifty

A duel quiz for two players on one device. Vanilla HTML, CSS and JavaScript; no build step, no runtime dependencies, nothing sent anywhere.

So far there is a UI lab (`#/lab`) and a clickable prototype of the duel (`#/arena`). The game itself arrives in later releases: see the [implementation plan](docs/IMPLEMENTATION_PLAN.md).

## Run

Requires Node 22 or later.

```sh
npm start        # http://localhost:8080/FiftyFifty/ and the same on your local network
```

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
