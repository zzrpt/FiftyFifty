import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

// An ignored file works locally but is missing from the published site.
test('no source, asset or test file is hidden by .gitignore', () => {
  const ignored = execFileSync(
    'git',
    ['ls-files', '--others', '--ignored', '--exclude-standard', '--', 'src', 'assets', 'tests', 'tools', ':!:**/.DS_Store'],
    { cwd: root, encoding: 'utf8' },
  );
  assert.equal(ignored, '');
});
