const QUERIES = ['(pointer: coarse)', '(any-pointer: fine)', '(hover: hover)', '(orientation: portrait)'];

export function readEnvironment() {
  const [coarse, anyFine, hover, portrait] = QUERIES.map((query) => matchMedia(query).matches);
  const root = document.documentElement;
  return {
    width: root.clientWidth,
    height: window.innerHeight,
    pixelRatio: window.devicePixelRatio,
    coarse,
    anyFine,
    hover,
    portrait,
    languages: [...navigator.languages],
    // Opened from the Home Screen, without browser bars. The second check is for iOS.
    standalone: matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true,
    apis: {
      serviceWorker: 'serviceWorker' in navigator && window.isSecureContext,
      fullscreen: typeof root.requestFullscreen === 'function',
      wakeLock: 'wakeLock' in navigator,
      vibrate: 'vibrate' in navigator,
      decompression: 'DecompressionStream' in window,
      keyboardLayout: Boolean(navigator.keyboard?.getLayoutMap),
    },
  };
}

/** Calls back after resize, rotation, zoom or input changes. Returns an unsubscribe function. */
export function watchEnvironment(onChange) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(onChange);
  };
  window.addEventListener('resize', schedule, options);
  window.visualViewport?.addEventListener('resize', schedule, options);
  for (const query of QUERIES) matchMedia(query).addEventListener('change', schedule, options);
  return () => {
    cancelAnimationFrame(frame);
    controller.abort();
  };
}
