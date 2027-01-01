import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectLocale } from '../../src/core/locale.js';
import { resetSettings, sanitizeSettings } from '../../src/core/settings.js';
import { parseRoute } from '../../src/core/routes.js';
import { mapKey } from '../../src/core/keymap.js';
import { evaluate } from '../../src/core/requirements.js';

const available = ['en', 'hu'];

test('language: explicit choice, then first translated preference, then English', () => {
  assert.equal(selectLocale(null, ['hu-HU', 'en'], available), 'hu');
  assert.equal(selectLocale(null, ['de-DE', 'HU'], available), 'hu');
  assert.equal(selectLocale(null, ['de-DE', 'fr'], available), 'en');
  assert.equal(selectLocale(null, [], available), 'en');
  assert.equal(selectLocale('en', ['hu-HU'], available), 'en');
  assert.equal(selectLocale('xx', ['hu'], available), 'hu');
});

test('settings: invalid stored values are dropped and reset keeps the language', () => {
  assert.deepEqual(sanitizeSettings({ theme: 'neon', language: 'de', extra: 1 }, available), { theme: 'system', language: null });
  assert.deepEqual(sanitizeSettings(null, available), { theme: 'system', language: null });
  assert.deepEqual(resetSettings({ theme: 'dark', language: 'en' }), { theme: 'system', language: 'en' });
});

test('routes: unknown hashes go to Play', () => {
  assert.equal(parseRoute('#/studio'), 'studio');
  assert.equal(parseRoute('#/lab?x=1'), 'lab');
  assert.equal(parseRoute(''), 'play');
  assert.equal(parseRoute('#/constructor'), 'play');
});

test('keys: each player has own keys and left Shift differs from right', () => {
  assert.deepEqual(mapKey('KeyW'), { player: 1, action: 'up' });
  assert.deepEqual(mapKey('NumpadEnter'), { player: 2, action: 'commit' });
  assert.equal(mapKey('ShiftRight'), null);
  assert.equal(mapKey('toString'), null);
});

test('requirements: the suggested fix matches what can work on the device', () => {
  const phone = { width: 390, height: 750, coarse: true, apis: {} };
  assert.equal(evaluate({ minWidth: 390 }, phone).ok, true);
  assert.equal(evaluate({ minWidth: 700 }, phone).missing[0].fix, 'rotate');
  assert.equal(evaluate({ minWidth: 800 }, phone).missing[0].fix, 'device');
  assert.equal(evaluate({ minWidth: 800 }, { ...phone, coarse: false }).missing[0].fix, 'enlarge');
  assert.deepEqual(evaluate({ apis: ['serviceWorker'] }, phone).missing, [{ kind: 'api', need: 'serviceWorker', fix: 'browser' }]);
});
