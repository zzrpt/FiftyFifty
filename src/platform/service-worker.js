const scriptUrl = new URL('../../sw.js', import.meta.url);
const scopeUrl = new URL('./', scriptUrl);

function askVersion(worker) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1000);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data);
    };
    worker.postMessage({ type: 'version' }, [channel.port2]);
  });
}

async function findRegistration() {
  const registration = await navigator.serviceWorker.getRegistration(scopeUrl);
  // Other sites on the same origin may have a worker with a wider scope.
  return registration?.scope === scopeUrl.href ? registration : undefined;
}

export async function getStatus() {
  const registration = await findRegistration();
  if (!registration) return { state: 'none', version: null };
  const worker = registration.waiting ?? registration.installing ?? registration.active;
  const state = registration.waiting ? 'waiting' : registration.installing ? 'installing' : 'active';
  return { state, version: worker ? await askVersion(worker) : null };
}

/** @param {() => void} onChange called whenever the worker state changes */
export async function register(onChange) {
  const registration = await navigator.serviceWorker.register(scriptUrl);
  const follow = (worker) => worker?.addEventListener('statechange', onChange);
  follow(registration.installing);
  registration.addEventListener('updatefound', () => {
    follow(registration.installing);
    onChange();
  });
}

export async function checkForUpdate() {
  await (await findRegistration())?.update();
}

export async function applyUpdate() {
  (await findRegistration())?.waiting?.postMessage({ type: 'skip-waiting' });
}

export async function unregister() {
  await (await findRegistration())?.unregister();
}
