const ACCENTS = {
  a: 'á', e: 'é', i: 'í', o: 'ő', u: 'ű', c: 'ç', n: 'ñ', s: 'š', z: 'ž',
  A: 'Á', E: 'É', I: 'Í', O: 'Ő', U: 'Ű', C: 'Ç', N: 'Ñ', S: 'Š', Z: 'Ž',
};

const SHORT_LABEL = 14;

/** Accented and longer than English, keeping {placeholders} intact (L10N-004). */
export function pseudoText(text) {
  const accented = text
    .split(/(\{\w+\})/)
    .map((part) => (part.startsWith('{') ? part : part.replace(/[a-z]/gi, (letter) => ACCENTS[letter] ?? letter)))
    .join('');
  if (text.length <= SHORT_LABEL) return `[${accented} ${accented}]`;
  const words = accented.split(' ').filter((word) => !word.includes('{'));
  let extra = '';
  for (let i = 0; extra.length < text.length * 0.4 && words.length; i += 1) extra += ` ${words[i % words.length]}`;
  return `[${accented}${extra}]`;
}

export function pseudoDictionary(source) {
  return Object.fromEntries(Object.entries(source).map(([key, entry]) => [
    key,
    typeof entry === 'string'
      ? pseudoText(entry)
      : Object.fromEntries(Object.entries(entry).map(([category, text]) => [category, pseudoText(text)])),
  ]));
}
