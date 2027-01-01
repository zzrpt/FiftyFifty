export const THEMES = Object.freeze(['system', 'light', 'dark']);

export const DEFAULT_SETTINGS = Object.freeze({ theme: 'system', language: null });

/** Stored data is untrusted: keep only known, valid values. */
export function sanitizeSettings(raw, languages) {
  return {
    theme: THEMES.includes(raw?.theme) ? raw.theme : DEFAULT_SETTINGS.theme,
    language: languages.includes(raw?.language) ? raw.language : DEFAULT_SETTINGS.language,
  };
}

/** The chosen interface language survives a reset (L10N-006). */
export function resetSettings(current) {
  return { ...DEFAULT_SETTINGS, language: current.language };
}
