/**
 * @param {Record<string, Record<string, string|Record<string, string>>>} dictionaries must include `en`
 * @param {string} initial
 */
export function createI18n(dictionaries, initial) {
  let locale = initial;

  const intlLocale = () => (locale in dictionaries && locale !== 'qps' ? locale : 'en');

  /** Plural entries are objects keyed by plural category, chosen by `params.count`. */
  function t(key, params = {}) {
    let entry = dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? key;
    if (typeof entry === 'object') {
      const category = new Intl.PluralRules(intlLocale()).select(params.count);
      entry = entry[category] ?? entry.other;
    }
    return entry.replace(/\{(\w+)\}/g, (placeholder, name) => {
      if (!(name in params)) return placeholder;
      const value = params[name];
      return typeof value === 'number' ? new Intl.NumberFormat(intlLocale()).format(value) : String(value);
    });
  }

  return {
    t,
    number: (value) => new Intl.NumberFormat(intlLocale()).format(value),
    get locale() { return locale; },
    /** Value for the `lang` attribute. */
    get lang() { return locale === 'qps' ? 'en-XA' : locale; },
    setLocale(next) { locale = next; },
  };
}
