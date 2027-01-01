export const ROUTES = Object.freeze(['play', 'studio', 'lab']);

/** @returns {string} the route named by a URL hash, or the start route */
export function parseRoute(hash) {
  const name = String(hash).replace(/^#\/?/, '').split(/[/?]/)[0];
  return ROUTES.includes(name) ? name : ROUTES[0];
}
