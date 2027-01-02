import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseQuiz } from '../../src/core/content/quiz.js';
import { eligibleQuestions } from '../../src/core/game/rules.js';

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

// A project site lives in a subpath, so install files must use relative paths that exist (PLT-024).
test('the web app manifest and Home Screen icon resolve relatively', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../manifest.webmanifest', import.meta.url), 'utf8'));
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const touchIcon = html.match(/rel="apple-touch-icon" href="([^"]+)"/)[1];
  assert.equal(manifest.start_url, './');
  for (const path of [touchIcon, ...manifest.icons.map(({ src }) => src)]) {
    assert.equal(path.startsWith('/'), false, path);
    assert.ok(readFileSync(new URL(path, new URL('../../', import.meta.url))).length, path);
  }
});

test('the publish workflow keeps built-in quiz Markdown', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/publish.yml', import.meta.url), 'utf8');
  assert.equal(workflow.includes("find _site -name '*.md' -delete"), false);
  assert.equal(workflow.includes('for optional in manifest.webmanifest quizzes'), true);
});

test('all four shipped quizzes validate and fill every difficulty with at least ten questions (CNT-050, CNT-051, CNT-053)', () => {
  const index = JSON.parse(readFileSync(new URL('../../quizzes/index.json', import.meta.url), 'utf8'));
  assert.equal(index.length, 4);
  for (const entry of index) {
    const { quiz, findings } = parseQuiz(readFileSync(new URL(`../../quizzes/${entry.path}`, import.meta.url), 'utf8'));
    assert.deepEqual(findings.filter(({ severity }) => severity === 'error'), [], entry.id);
    assert.equal(quiz.id, entry.id);
    assert.equal(quiz.language, entry.language);
    assert.equal(quiz.categoryId, entry.categoryId);
    assert.ok(quiz.questions.length >= 30, entry.id);
    for (const difficulty of [1, 2, 3]) assert.ok(eligibleQuestions(quiz.questions, difficulty).length >= 10, `${entry.id}, level ${difficulty}`);
  }
});
