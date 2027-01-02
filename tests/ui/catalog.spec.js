import { test, expect } from '@playwright/test';
import { failOnProblems } from './helpers.js';

failOnProblems(test);

test('catalog search, searchable categories, content language and empty-state clearing (SCR-011–016)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./#/play');
  const cards = page.locator('[data-quiz]');
  const search = page.getByRole('searchbox', { name: 'Search quizzes', exact: true });
  await expect(cards).toHaveCount(4);
  await search.fill('VARMEGYEK');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-quiz', 'hungarian-counties');
  await search.fill('19');
  await expect(cards).toHaveCount(1);
  await search.fill('');
  await page.getByRole('combobox', { name: 'Content language', exact: true }).selectOption('hu');
  await expect(cards).toHaveCount(2);
  await page.getByText('Category: All categories', { exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search categories', exact: true }).fill('HIST');
  const category = page.getByRole('combobox', { name: 'Category', exact: true });
  await expect(category.locator('option')).toHaveText(['All categories', 'History']);
  await category.selectOption('history');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-quiz', 'hungarian-kings');
  await page.getByRole('combobox', { name: 'Content language', exact: true }).selectOption('en');
  await expect(page.getByRole('heading', { name: 'No matching quizzes' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(cards).toHaveCount(4);
  await expect(search).toBeFocused();
  await expect(page.locator('[data-quiz="hungarian-counties"]')).toHaveAccessibleName(/Magyarország 19 vármegyéje/);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('dialog').getByRole('radio', { name: 'Magyar', exact: true }).check();
  await page.keyboard.press('Escape');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await page.locator('.play__copy').evaluateAll((copies) => copies.every((copy) =>
      copy.getBoundingClientRect().width >= Math.min(6 * parseFloat(getComputedStyle(copy).fontSize), copy.parentElement.clientWidth / 2)))).toBe(true);
  }
});

test('returning from a played match preserves filters/scroll and recent quizzes survive reload (SCR-003, SCR-017)', async ({ page }) => {
  const entries = Array.from({ length: 20 }, (_, index) => ({ id: `fixture-${index}`, path: `fixture-${index}/quiz.md` }));
  await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: entries }));
  await page.route(/\/quizzes\/fixture-\d+\/quiz\.md$/, (route) => {
    const id = route.request().url().match(/fixture-(\d+)/)[1];
    return route.fulfill({ contentType: 'text/markdown', body: `# Quiz ${Number(id) + 1}
format: fiftyfifty/1
id: fixture-${id}
language: ${Number(id) % 2 ? 'hu' : 'en'}
category: science
description: A quiz for the catalog flow.

---

## Q1
difficulty: 1

What is correct?

- [x] Right
- [ ] Wrong one
- [ ] Wrong two
- [ ] Wrong three` });
  });
  await page.addInitScript(() => { Element.prototype.requestFullscreen = undefined; });
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/play');
  const search = page.getByRole('searchbox', { name: 'Search quizzes', exact: true });
  await search.fill('Quiz');
  await page.getByRole('combobox', { name: 'Content language', exact: true }).selectOption('en');
  const card = page.locator('[data-quiz="fixture-18"]');
  await card.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(0);
  await card.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Start duel', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready', exact: true })).toBeVisible();
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await expect(page.locator('.panel--1').getByText('Ready. Waiting for the other player', { exact: true })).toBeVisible();
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'question', { timeout: 5000 });
  await expect(page.locator('.arena[data-live]')).toBeVisible();
  for (const [player, text] of [[1, 'Right'], [2, 'Wrong one']]) {
    const index = await page.locator(`.panel--${player} .answer`).evaluateAll(
      (buttons, value) => buttons.findIndex((button) => button.querySelector('.answer__text')?.textContent === value), text);
    await page.keyboard.press((player === 1 ? ['KeyW', 'KeyA', 'KeyD', 'KeyS'] : ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])[index]);
    await page.keyboard.press(player === 1 ? 'ShiftLeft' : 'Enter');
  }
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'result');
  await page.goBack();
  await page.getByRole('dialog').getByRole('button', { name: 'Leave match', exact: true }).click();
  await expect(page).toHaveURL(/#\/play$/);
  await expect(search).toHaveValue('Quiz');
  await expect(page.getByRole('combobox', { name: 'Content language', exact: true })).toHaveValue('en');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(scroll, 0);
  await search.fill('missing');
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  const recent = page.getByRole('region', { name: 'Recently played', exact: true });
  await expect(recent.getByRole('button', { name: 'Quiz 19', exact: true })).toBeVisible();
  await page.reload();
  await expect(recent.getByRole('button', { name: 'Quiz 19', exact: true })).toBeVisible();
});
