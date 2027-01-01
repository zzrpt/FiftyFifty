/**
 * Explicit choice, then the first preferred language that has a translation, then the fallback.
 * @param {string|null} explicit
 * @param {readonly string[]} preferred BCP 47 tags in order of preference
 * @param {readonly string[]} available
 * @returns {string}
 */
export function selectLocale(explicit, preferred, available, fallback = 'en') {
  if (explicit && available.includes(explicit)) return explicit;
  for (const tag of preferred) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (available.includes(base)) return base;
  }
  return fallback;
}
