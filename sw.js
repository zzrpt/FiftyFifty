// Release 0.1: install and update trial only, no caching. Offline support arrives in 0.8.
const VERSION = '0.1.0';

self.addEventListener('message', (event) => {
  if (event.data?.type === 'version') event.ports[0]?.postMessage(VERSION);
  if (event.data?.type === 'skip-waiting') self.skipWaiting();
});
