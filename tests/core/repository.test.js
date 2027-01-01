import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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

test('the publish workflow keeps built-in quiz Markdown', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/publish.yml', import.meta.url), 'utf8');
  assert.equal(workflow.includes("find _site -name '*.md' -delete"), false);
  assert.equal(workflow.includes('for optional in manifest.webmanifest quizzes'), true);
});
