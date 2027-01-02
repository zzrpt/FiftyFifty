export const OPERATIONS = ['add', 'subtract', 'multiply', 'divide'];
export const CONVERSIONS = {
  temperature: ['C', 'F', 'K'],
  length: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'mi'],
  volume: ['mL', 'L', 'm3', 'gal'],
  mass: ['mg', 'g', 'kg', 't', 'oz', 'lb'],
  area: ['cm2', 'm2', 'km2', 'ha'],
};
export const UNIT_LABELS = { C: '°C', F: '°F', K: 'K', mm: 'mm', cm: 'cm', m: 'm', km: 'km', in: 'in', ft: 'ft', mi: 'mi',
  mL: 'mL', L: 'L', m3: 'm³', gal: 'US gal', mg: 'mg', g: 'g', kg: 'kg', t: 't', oz: 'oz', lb: 'lb', cm2: 'cm²', m2: 'm²', km2: 'km²', ha: 'ha' };
const PAIRS = [['C', 'F'], ['C', 'K'], ['mm', 'cm'], ['cm', 'm'], ['m', 'km'], ['in', 'cm'],
  ['mL', 'L'], ['L', 'm3'], ['g', 'kg'], ['kg', 'lb'], ['cm2', 'm2'], ['m2', 'km2']];
export const DEFAULT_MATH = Object.freeze({
  difficulty: 2, operations: OPERATIONS, conversions: [], directions: PAIRS.flatMap(([a, b]) => [`${a}:${b}`, `${b}:${a}`]),
  minimum: 1, maximum: null, negative: false, decimal: false, precision: 2, levels: {},
});
const levelValue = (value) => [1, 2, 3, 'mixed'].includes(value) ? value : null;

/** Sanitize remembered Math settings without enabling a deliberately disabled source.
 * @param {object} raw
 */
export function sanitizeMathSettings(raw) {
  const list = (key, allowed) => Array.isArray(raw?.[key])
    ? [...new Set(raw[key].filter((value) => allowed.includes(value)))] : [...DEFAULT_MATH[key]];
  const directions = Object.values(CONVERSIONS).flatMap((units) => units.flatMap((a) => units.filter((b) => a !== b).map((b) => `${a}:${b}`)));
  return {
    difficulty: levelValue(raw?.difficulty) ?? 2,
    operations: list('operations', OPERATIONS),
    conversions: list('conversions', Object.keys(CONVERSIONS)),
    directions: list('directions', directions),
    minimum: Number.isInteger(raw?.minimum) && raw.minimum >= 0 && raw.minimum <= 1000 ? raw.minimum : 1,
    maximum: Number.isInteger(raw?.maximum) && raw.maximum >= 1 && raw.maximum <= 1000 ? raw.maximum : null,
    negative: raw?.negative === true, decimal: raw?.decimal === true,
    precision: Number.isInteger(raw?.precision) && raw.precision >= 0 && raw.precision <= 4 ? raw.precision : 2,
    levels: Object.fromEntries(['arithmetic', ...Object.keys(CONVERSIONS)].map((key) => [key, levelValue(raw?.levels?.[key])]).filter(([, value]) => value !== null)),
  };
}

/** Return the UI finding key for a configuration that cannot start. */
export function mathProblem(settings) {
  if (!settings.operations.length && !settings.conversions.length) return 'math.noSources';
  if (!Number.isInteger(settings.minimum) || settings.minimum < 0 || settings.minimum > 1000
    || (settings.maximum !== null && (!Number.isInteger(settings.maximum) || settings.maximum < 1
      || settings.maximum > 1000 || settings.minimum > settings.maximum))) return 'math.invalidRange';
  if (settings.conversions.some((category) => !settings.directions.some((pair) => CONVERSIONS[category].includes(pair.split(':')[0])))) return 'math.noDirections';
  return null;
}

const abs = (value) => value < 0n ? -value : value;
function fraction(n, d = 1n) {
  if (!d) throw new RangeError('Division by zero');
  if (d < 0n) { n = -n; d = -d; }
  let a = abs(n), b = d;
  while (b) [a, b] = [b, a % b];
  return { n: n / a, d: d / a };
}
function decimal(value) {
  const text = String(value);
  if (!/^-?\d+(?:\.\d+)?$/.test(text)) throw new Error('Invalid decimal');
  const places = text.split('.')[1]?.length ?? 0;
  return fraction(BigInt(text.replace('.', '')), 10n ** BigInt(places));
}
const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
const negate = (a) => ({ n: -a.n, d: a.d });
const multiply = (a, b) => fraction(a.n * b.n, a.d * b.d);
const divide = (a, b) => fraction(a.n * b.d, a.d * b.n);
const equal = (a, b) => a.n === b.n && a.d === b.d;

/** Round exactly once, half away from zero, returning a fixed decimal string.
 * @param {bigint} numerator
 * @param {bigint} denominator
 * @param {number} places
 */
export function roundExact(numerator, denominator, places) {
  if (!Number.isInteger(places) || places < 0 || places > 4) throw new RangeError('Precision must be 0–4');
  const value = fraction(numerator, denominator);
  const scale = 10n ** BigInt(places);
  const scaled = abs(value.n) * scale;
  let rounded = scaled / value.d;
  if (2n * (scaled % value.d) >= value.d) rounded++;
  const digits = rounded.toString().padStart(places + 1, '0');
  return `${value.n < 0n && rounded ? '-' : ''}${places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits}`;
}

const SCALES = { mm: '0.001', cm: '0.01', m: '1', km: '1000', in: '0.0254', ft: '0.3048', mi: '1609.344',
  mL: '0.001', L: '1', m3: '1000', gal: '3.785411784', mg: '0.001', g: '1', kg: '1000', t: '1000000',
  oz: '28.349523125', lb: '453.59237', cm2: '0.0001', m2: '1', km2: '1000000', ha: '10000' };
const scaleOf = (id) => id === 'F' ? fraction(5n, 9n) : decimal(SCALES[id] ?? '1');
const offsetOf = (id) => id === 'F' ? fraction(-160n, 9n) : id === 'K' ? decimal('-273.15') : decimal('0');
function conversion(value, from, to) {
  const category = Object.keys(CONVERSIONS).find((key) => CONVERSIONS[key].includes(from) && CONVERSIONS[key].includes(to));
  if (!category || from === to) throw new Error('Invalid conversion pair');
  const base = add(multiply(value, scaleOf(from)), offsetOf(from));
  if (category === 'temperature' && add(base, decimal('273.15')).n < 0n) throw new RangeError('Temperature is below absolute zero');
  return divide(add(base, negate(offsetOf(to))), scaleOf(to));
}

/** Convert supported units with exact factors before final rounding.
 * @param {string} value
 * @param {string} from
 * @param {string} to
 * @param {number} precision
 */
export function convertUnits(value, from, to, precision = 2) {
  const result = conversion(decimal(value), from, to);
  return roundExact(result.n, result.d, precision);
}

const SYMBOLS = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
const PRIORITY = { add: 1, subtract: 1, multiply: 2, divide: 2 };
function calculate(tree) {
  if (tree.value !== undefined) return decimal(tree.value);
  const a = calculate(tree.left), b = calculate(tree.right);
  if (!a || !b || (tree.op === 'divide' && !b.n)) return null;
  if (tree.op === 'add') return add(a, b);
  if (tree.op === 'subtract') return add(a, negate(b));
  if (tree.op === 'multiply') return multiply(a, b);
  if (tree.op === 'divide') return divide(a, b);
  throw new Error('Unknown operation');
}

/** Evaluate an expression tree without eval or floating-point arithmetic.
 * @param {object} tree
 * @returns {{n: bigint, d: bigint}}
 */
export function evaluateExpression(tree) {
  const result = calculate(tree);
  if (!result) throw new RangeError('Division by zero');
  return result;
}
function canonical(tree) {
  if (tree.value !== undefined) { const value = decimal(tree.value); return `${value.n}/${value.d}`; }
  const parts = [canonical(tree.left), canonical(tree.right)];
  if (['add', 'multiply'].includes(tree.op)) parts.sort();
  return `${tree.op}(${parts.join(',')})`;
}
function validTree(tree, settings) {
  const value = calculate(tree);
  return value && (settings.negative || value.n >= 0n) && (settings.decimal || value.d === 1n)
    && (tree.value !== undefined || (validTree(tree.left, settings) && validTree(tree.right, settings)));
}

/** Generate a finite, unique quiz pool; the caller reports any reduced round capacity.
 * @param {{settings: object, rounds: number, answers?: number, locale: string, t: Function, random?: Function}} config
 */
export function createMathQuiz({ settings, rounds, answers = 4, locale, t, random = Math.random }) {
  const problem = mathProblem(settings);
  if (problem) throw new Error(problem);
  const pick = (items) => items[Math.floor(random() * items.length)];
  const integer = (min, max) => min + Math.floor(random() * (max - min + 1));
  const levelFor = (kind) => {
    const level = settings.levels[kind] ?? settings.difficulty;
    return level === 'mixed' ? integer(1, 3) : level;
  };
  const formats = Array.from({ length: 5 }, (_, precision) => new Intl.NumberFormat(locale === 'qps' ? 'en' : locale,
    { useGrouping: false, minimumFractionDigits: precision, maximumFractionDigits: precision }));
  const format = (value, precision = 0) => formats[precision].format(Number(value));
  const symbols = { ...SYMBOLS, ...(locale === 'hu' ? { multiply: '·', divide: ':' } : {}) };
  const renderFraction = (value) => value.d === 1n ? format(value.n.toString()) : `(${format(value.n.toString())} ${symbols.divide} ${format(value.d.toString())})`;
  function render(tree) {
    if (tree.value !== undefined) {
      const text = format(tree.value, String(tree.value).split('.')[1]?.length ?? 0);
      return decimal(tree.value).n < 0n ? `(${text})` : text;
    }
    const child = (node, right) => {
      const text = render(node);
      const bracket = node.op && (PRIORITY[node.op] < PRIORITY[tree.op]
        || (right && PRIORITY[node.op] === PRIORITY[tree.op] && ['subtract', 'divide'].includes(tree.op)));
      return bracket ? `(${text})` : text;
    };
    return `${child(tree.left, false)} ${symbols[tree.op]} ${child(tree.right, true)}`;
  }
  function operand(op, level) {
    const normal = ['multiply', 'divide'].includes(op) ? [5, 12, 25][level - 1] : [20, 100, 1000][level - 1];
    const max = settings.maximum ?? Math.max(normal, settings.minimum);
    const places = settings.decimal ? Math.min(1, settings.precision) : 0;
    const scale = 10 ** places;
    const value = integer(settings.minimum * scale, max * scale) / scale;
    return { value: String(settings.negative && random() < 0.5 ? -value : value) };
  }
  function atomic(op, level) {
    let left = operand(op, level), right = operand(op, level);
    if (op === 'divide') {
      if (!decimal(right.value).n) return null;
      const product = multiply(decimal(left.value), decimal(right.value));
      if (settings.maximum !== null && abs(product.n) > BigInt(settings.maximum) * product.d) return null;
      left = { value: roundExact(product.n, product.d, settings.decimal ? 2 : 0) };
    }
    if (op === 'subtract' && !settings.negative && add(decimal(left.value), negate(decimal(right.value))).n < 0n) [left, right] = [right, left];
    return { op, left, right };
  }
  function arithmetic(level, op) {
    let tree = atomic(op, level);
    if (!tree) return null;
    if (level === 3) {
      const join = pick(settings.operations);
      const other = random() < 0.5 ? operand(join, level) : atomic(pick(settings.operations), level);
      if (!other) return null;
      tree = { op: join, left: tree, right: other };
    }
    if (!validTree(tree, settings)) return null;
    const result = calculate(tree);
    const wrong = OPERATIONS.filter((kind) => kind !== tree.op).map((kind) => calculate({ ...tree, op: kind })).filter(Boolean);
    return { key: canonical(tree), prompt: render(tree), result, wrong, tree, precision: settings.decimal ? settings.precision : 0 };
  }
  function converted(category, level) {
    const pair = pick(settings.directions.filter((value) => CONVERSIONS[category].includes(value.split(':')[0])));
    const [from, to] = pair.split(':');
    const imperial = ['in', 'ft', 'mi', 'gal', 'oz', 'lb'].some((id) => id === from || id === to);
    const easy = level === 1 || (imperial && level < 3);
    const precision = settings.precision;
    const factor = divide(scaleOf(from), scaleOf(to));
    let source = easy ? integer(1, 20) : integer(1, level === 2 ? 200 : 1000);
    if (category !== 'temperature' && !imperial && factor.n < factor.d) source *= Number(factor.d / factor.n);
    if (category === 'temperature') source = from === 'K' ? source : source - (easy ? 0 : 100);
    if (!easy && precision > 0 && random() < 0.5) source /= 10;
    const value = decimal(String(source));
    const result = conversion(value, from, to);
    const offset = divide(add(offsetOf(from), negate(offsetOf(to))), scaleOf(to));
    const wrong = [value, multiply(value, factor), multiply(result, decimal('10')), divide(result, decimal('10')),
      add(multiply(value, factor), negate(offset))];
    const sourceText = format(String(source), Number.isInteger(source) ? 0 : 1);
    return {
      key: `${from}:${to}:${value.n}/${value.d}`,
      prompt: t('math.convert', { value: sourceText, from: UNIT_LABELS[from], to: UNIT_LABELS[to] }),
      result, wrong, precision, unit: UNIT_LABELS[to], source: String(source), from, to,
      formula: `${sourceText} ${symbols.multiply} ${renderFraction(factor)}${offset.n ? ` ${offset.n < 0n ? '−' : '+'} ${renderFraction({ ...offset, n: abs(offset.n) })}` : ''}`,
    };
  }
  const questions = [], keys = new Set(), prompts = new Set();
  const wanted = Math.min(100, rounds) + 3;
  let target = null;
  let retries = 0;
  for (let attempt = 0; questions.length < wanted && attempt < wanted * 80 + 200; attempt++) {
    if (!target || retries >= 80) {
      const kind = !settings.operations.length ? 'conversion' : !settings.conversions.length ? 'arithmetic' : random() < 0.5 ? 'arithmetic' : 'conversion';
      const category = kind === 'arithmetic' ? kind : pick(settings.conversions);
      target = { kind, category, level: levelFor(category), op: kind === 'arithmetic' ? pick(settings.operations) : null };
      retries = 0;
    }
    retries++;
    const { kind, category, level, op } = target;
    const item = kind === 'arithmetic' ? arithmetic(level, op) : converted(category, level);
    if (!item || keys.has(item.key) || prompts.has(item.prompt)) continue;
    keys.add(item.key);
    prompts.add(item.prompt);
    const correct = roundExact(item.result.n, item.result.d, item.precision);
    const values = new Set([correct]);
    const validAnswer = (value) => category !== 'temperature'
      || add(value, negate(decimal({ C: '-273.15', F: '-459.67', K: '0' }[item.to]))).n >= 0n;
    for (const value of item.wrong) {
      const magnitude = abs(item.result.n) * value.d;
      const wrongMagnitude = abs(value.n) * item.result.d;
      if (validAnswer(value) && wrongMagnitude <= 10n * magnitude && (wrongMagnitude * 10n >= magnitude || magnitude === 0n)) {
        values.add(roundExact(value.n, value.d, item.precision));
      }
    }
    const rounded = decimal(correct);
    for (let step = 1; values.size < answers; step++) {
      const near = add(rounded, decimal(String(step % 2 ? (step + 1) / 2 : -step / 2)));
      if (validAnswer(near)) values.add(roundExact(near.n, near.d, item.precision));
    }
    const id = `math-${questions.length + 1}`;
    const shown = (value) => `${format(value, item.precision)}${item.unit ? ` ${item.unit}` : ''}`;
    const sign = equal(rounded, item.result) ? '=' : '≈';
    questions.push({
      id, difficulty: level, language: locale,
      prompt: { text: item.prompt },
      answers: [...values].slice(0, answers).map((value, index) => ({
        id: `${id}-${index + 1}`, content: { text: shown(value) }, correct: index === 0, value,
      })),
      correctAnswerId: `${id}-1`,
      explanation: `${item.formula ?? item.prompt} ${sign} ${shown(correct)}`,
      math: { kind, category, key: item.key, tree: item.tree, source: item.source, from: item.from, to: item.to, exact: `${item.result.n}/${item.result.d}`, precision: item.precision },
    });
    target = null;
  }
  return { formatVersion: 'fiftyfifty/1', id: 'math-duel', isMath: true, title: t('play.math'), description: t('play.mathDescription'),
    categoryId: 'mathematics', language: locale, questions, assets: [] };
}
