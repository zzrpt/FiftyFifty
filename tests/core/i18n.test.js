import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import en from '../../src/i18n/en.js';
import hu from '../../src/i18n/hu.js';
import { createI18n } from '../../src/i18n/index.js';
import { pseudoText } from '../../src/i18n/pseudo.js';

const placeholders = (entry) => [...new Set(JSON.stringify(entry).match(/\{\w+\}/g) ?? [])].sort();

test('every language has the same keys and placeholders', () => {
  assert.deepEqual(Object.keys(hu).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) assert.deepEqual(placeholders(hu[key]), placeholders(en[key]), key);
});

test('no key is missing or unused', () => {
  const root = new URL('../../src/', import.meta.url);
  const source = readdirSync(root, { recursive: true })
    .filter((path) => path.endsWith('.js') && !path.startsWith('i18n'))
    .map((path) => readFileSync(new URL(path, root), 'utf8'))
    .join('\n');
  // Dynamic keys are written as templates; their fixed start marks the whole group as used.
  const prefixes = [...source.matchAll(/`([a-z]+\.(?:[\w.]*\.)?)\$\{/g)].map((match) => match[1]);
  const dynamic = [...source.matchAll(/`\$\{\w+\}\.(\w+)`/g)].map((match) => `.${match[1]}`);

  for (const [, key] of source.matchAll(/\bt\('([\w.-]+)'/g)) assert.ok(key in en, `missing: ${key}`);

  const unused = Object.keys(en).filter((key) => !source.includes(`'${key}'`)
    && !prefixes.some((prefix) => key.startsWith(prefix))
    && !dynamic.some((suffix) => key.endsWith(suffix)));
  assert.deepEqual(unused, []);
});

test('translation: placeholders, plurals, numbers and English as fallback', () => {
  const i18n = createI18n({
    en: { hello: 'Hello {name}', items: { one: '{count} item', other: '{count} items' }, only: 'Only English' },
    hu: { hello: 'Szia {name}', items: { one: '{count} elem', other: '{count} elem' } },
  }, 'en');
  assert.equal(i18n.t('items', { count: 1 }), '1 item');
  assert.equal(i18n.t('items', { count: 1500 }), '1,500 items');
  assert.equal(i18n.t('hello'), 'Hello {name}');
  i18n.setLocale('hu');
  assert.equal(i18n.t('hello', { name: 'Ada' }), 'Szia Ada');
  assert.equal(i18n.t('only'), 'Only English');
});

test('pseudo-language lengthens text and keeps placeholders', () => {
  assert.ok(pseudoText('Settings').length >= 'Settings'.length * 2);
  const long = 'It needs an area at least {need} px wide.';
  assert.ok(pseudoText(long).length >= long.length * 1.4);
  assert.ok(pseudoText(long).includes('{need}'));
});
