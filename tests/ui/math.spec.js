import { test, expect } from '@playwright/test';
import { failOnProblems } from './helpers.js';

failOnProblems(test);

test('Math settings disable empty sources, remember changes and cap a tiny pool before Start (MATH-001–004, 012)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/play');
  await page.locator('[data-focus-key="math-duel"]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('radio', { name: 'Medium', exact: true })).toBeChecked();
  for (const name of ['Addition', 'Subtraction', 'Multiplication', 'Division']) {
    await dialog.getByRole('checkbox', { name, exact: true }).uncheck();
  }
  await expect(dialog.getByRole('button', { name: 'Start duel', exact: true })).toBeDisabled();
  await expect(dialog.getByText('Enable at least one arithmetic operation or conversion category.', { exact: true })).toBeVisible();
  await dialog.getByText('Advanced math settings', { exact: true }).click();
  await dialog.getByRole('button', { name: 'Restore math defaults', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Start duel', exact: true })).toBeEnabled();
  for (const name of ['Subtraction', 'Multiplication', 'Division']) await dialog.getByRole('checkbox', { name, exact: true }).uncheck();
  await dialog.getByRole('spinbutton', { name: 'Maximum operand magnitude (optional)', exact: true }).fill('1');
  await expect(dialog.getByRole('combobox', { name: 'Rounds', exact: true })).toHaveValue('1');
  await expect(dialog.getByText('Only 1 question matches, so the match has 1 round.')).toBeVisible();
  await dialog.getByRole('spinbutton', { name: 'Minimum operand magnitude', exact: true }).fill('2');
  await expect(dialog.getByRole('button', { name: 'Start duel', exact: true })).toBeDisabled();
  await dialog.getByRole('spinbutton', { name: 'Minimum operand magnitude', exact: true }).fill('1');
  await page.keyboard.press('Escape');
  await page.reload();
  await page.locator('[data-focus-key="math-duel"]').click();
  await expect(dialog.getByRole('checkbox', { name: 'Addition', exact: true })).toBeChecked();
  await expect(dialog.getByRole('checkbox', { name: 'Division', exact: true })).not.toBeChecked();
  await dialog.getByText('Advanced math settings', { exact: true }).click();
  await expect(dialog.getByRole('spinbutton', { name: 'Maximum operand magnitude (optional)', exact: true })).toHaveValue('1');
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const prefs = JSON.parse(localStorage.getItem('fiftyfifty:prefs'));
    localStorage.setItem('fiftyfifty:prefs', JSON.stringify({ ...prefs, language: 'hu' }));
  });
  await page.reload();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.locator('[data-focus-key="math-duel"]').click();
  await dialog.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
    const start = dialog.locator('[data-focus-key="start"]');
    const box = await start.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(640);
    expect(await dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await dialog.locator('.sheet__body').evaluate((element) => element.clientHeight)).toBeGreaterThanOrEqual(44);
  }
});

test('Hungarian C→K plays through result, review, rematch and recent shortcut (AC-46, AC-47)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('fiftyfifty:prefs', JSON.stringify({
    language: 'hu', rounds: 1, fullscreen: false,
    math: { operations: [], conversions: ['temperature'], directions: ['C:K'], difficulty: 1 },
  })));
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/arena?quiz=math-duel&setup=sideKeyboard');
  const ready = async () => {
    await expect(page.locator('.panel--1 .panel__hold')).toBeVisible();
    await page.keyboard.press('ShiftLeft', { delay: 600 });
    await page.keyboard.press('Enter', { delay: 600 });
    await expect(page.locator('.arena[data-live]')).toBeVisible({ timeout: 5000 });
  };
  await ready();
  const question = await page.locator('.panel--1 .panel__question').innerText();
  const source = Number(question.match(/([\d,]+) °C/)[1].replace(',', '.'));
  const correct = `${new Intl.NumberFormat('hu', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(source + 273.15)} K`;
  for (const player of [1, 2]) {
    const index = await page.locator(`.panel--${player} .answer`).evaluateAll((buttons, config) =>
      buttons.findIndex((button) => (button.querySelector('.answer__text').textContent === config.correct) === (config.player === 1)), { correct, player });
    expect(index).toBeGreaterThanOrEqual(0);
    await page.keyboard.press((player === 1 ? ['KeyW', 'KeyA', 'KeyD', 'KeyS'] : ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])[index]);
    await page.keyboard.press(player === 1 ? 'ShiftLeft' : 'Enter');
  }
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'result');
  await expect(page.locator('.panel--1')).toContainText(correct);
  await page.waitForTimeout(650);
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'final');
  await page.locator('.panel--1').getByRole('button', { name: 'Visszavágó', exact: true }).click();
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'ready');
  await page.evaluate(() => { location.hash = '#/play'; });
  await expect(page).toHaveURL(/#\/play/);
  await expect(page.locator('[data-focus-key="recent-math-duel"]')).toHaveText('Matematikapárbaj');
});
