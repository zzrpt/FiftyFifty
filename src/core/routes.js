export const ROUTES = Object.freeze(['play', 'studio', 'lab', 'arena']);

/** @returns {string} the route named by a URL hash, or the start route */
export function parseRoute(hash) {
  const name = String(hash).replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROUTES.includes(name) ? name : ROUTES[0];
}

/** @returns {Record<string, string>} the query part of a URL hash */
export function parseParams(hash) {
  return Object.fromEntries(new URLSearchParams(String(hash).split('?')[1] ?? ''));
}
