import { test, expect } from '@playwright/test';
import { failOnProblems } from './helpers.js';

failOnProblems(test);

const settingsButton = (page) => page.locator('[data-focus-key="settings"]');
const panel = (page) => page.getByRole('dialog');

test.describe('Hungarian browser', () => {
  test.use({ locale: 'hu-HU' });

  test('starts in Hungarian; an English choice survives reload and reset (AC-54, 56)', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'hu');
    await settingsButton(page).click();
    await panel(page).getByRole('radio', { name: 'English' }).check();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await panel(page).getByRole('button', { name: 'Reset settings' }).click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test.describe('untranslated browser language', () => {
  test.use({ locale: 'de-DE' });

  test('starts in English (AC-55)', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('link', { name: 'Play' })).toBeVisible();
  });
});

test('Back closes the panel before leaving the screen, and focus returns (SCR-002)', async ({ page }) => {
  await page.goto('./#/play');
  await page.getByRole('link', { name: 'Studio', exact: true }).click();
  await settingsButton(page).click();
  await expect(panel(page)).toBeVisible();
  await page.goBack();
  await expect(panel(page)).toBeHidden();
  await expect(page).toHaveURL(/#\/studio$/);
  await expect(settingsButton(page)).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#\/play$/);
});

test('the brand stays visible at every width', async ({ page }) => {
  for (const width of [320, 720, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('./');
    await expect(page.locator('.app__brand svg:visible')).toBeInViewport({ ratio: 1 });
  }
});

test('keyboard: the panel opens, takes arrow keys and closes with Escape', async ({ page }) => {
  await page.goto('./');
  await settingsButton(page).focus();
  await page.keyboard.press('Enter');
  await panel(page).getByRole('radio', { name: 'System' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(panel(page).getByRole('radio', { name: 'Dark' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(settingsButton(page)).toBeFocused();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('following the lab link from the panel leaves no panel in history', { tag: '@webkit' }, async ({ page }) => {
  await page.goto('./#/play');
  await settingsButton(page).click();
  await panel(page).getByRole('link', { name: 'Open the UI lab' }).click();
  await expect(page.getByRole('heading', { name: 'UI lab' })).toBeVisible();
  await expect(panel(page)).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/#\/play$/);
  await expect(panel(page)).toBeHidden();
});

test('a touch browser without fullscreen is told how to add the app to the Home Screen (PLT-024, UX-023)', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.addInitScript(() => { Element.prototype.requestFullscreen = undefined; });
  await page.goto('./#/play');
  await expect(page.getByText('Add to Home Screen')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await context.close();
});

test('key test reports simultaneous keys from both players and stops with Escape', async ({ page }) => {
  await page.goto('./#/lab');
  await page.getByRole('button', { name: 'Start key test' }).press('Enter');
  for (const key of ['KeyW', 'ShiftLeft', 'ArrowUp', 'Enter']) await page.keyboard.down(key);
  await expect(page.getByText('Held now: 4')).toBeVisible();
  await expect(page.locator('.keycap[data-active]')).toHaveCount(4);
  // A mapped key must not also press the focused button.
  await expect(page.getByRole('button', { name: 'Stop key test' })).toBeVisible();
  for (const key of ['KeyW', 'ShiftLeft', 'ArrowUp', 'Enter']) await page.keyboard.up(key);
  await expect(page.getByText('Most at once: 4').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Start key test' })).toBeVisible();
});

test('200% text: no overflow, and focused controls stay clear of the sticky bars (AC-32)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./#/lab');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  const buttons = page.locator('.app__main button:enabled');
  await buttons.last().focus();
  // Walking back up is what brings controls in under the top bar.
  for (let i = (await buttons.count()) - 1; i > 0; i -= 1) {
    await page.keyboard.press('Shift+Tab');
    const hidden = await page.evaluate(() => {
      const box = document.activeElement.getBoundingClientRect();
      const top = document.querySelector('.app__brand').getBoundingClientRect().bottom;
      const bottom = document.querySelector('.app__nav').getBoundingClientRect().top;
      return document.activeElement.closest('.app__main') && (box.bottom <= top || box.top >= bottom)
        ? document.activeElement.textContent
        : null;
    });
    expect(hidden).toBeNull();
  }
});

test('a key cap stays lit while either of its two keys is held', async ({ page }) => {
  await page.goto('./#/lab');
  await page.getByRole('button', { name: 'Start key test' }).click();
  await page.keyboard.down('Space');
  await page.keyboard.down('KeyP');
  await page.keyboard.up('Space');
  await expect(page.locator('.keycap[data-active]')).toHaveCount(1);
  await page.keyboard.up('KeyP');
  await expect(page.locator('.keycap[data-active]')).toHaveCount(0);
});

test('the Service Worker installs under the subpath', async ({ page }) => {
  await page.goto('./#/lab');
  await page.getByRole('button', { name: 'Install' }).click();
  await expect(page.getByText('Status: active')).toBeVisible();
  await expect(page.getByText('Version: 0.2.0')).toBeVisible();
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Status: not installed')).toBeVisible();
});

for (const language of ['English', 'Magyar', 'pseudo']) {
  test(`no horizontal scrolling at 320 px in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./#/lab');
    if (language === 'pseudo') await page.getByRole('button', { name: 'Pseudo-language' }).click();
    if (language === 'Magyar') {
      await settingsButton(page).click();
      await panel(page).getByRole('radio', { name: 'Magyar' }).check();
      await page.keyboard.press('Escape');
    }
    for (const route of ['lab', 'play', 'studio']) {
      await page.goto(`./#/${route}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
    await settingsButton(page).click();
    expect(await panel(page).locator('.sheet__body').evaluate((body) => body.scrollWidth - body.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('a too narrow screen explains itself and recovers without reload', async ({ page }) => {
  await page.setViewportSize({ width: 300, height: 600 });
  await page.goto('./');
  await expect(page.getByText('It needs an area at least 320 px wide.')).toBeVisible();
  await page.setViewportSize({ width: 360, height: 600 });
  await expect(page.getByRole('heading', { name: 'Start a duel' })).toBeVisible();
});

test('Play opens the launch panel; its settings are remembered and shape the match (SCR-020–022, GAME-002–004)', { tag: '@webkit' }, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/play');
  await expect(page.getByRole('button', { name: 'European Capitals Geography 30 questions' })).toBeVisible();
  await page.getByRole('button', { name: 'Everyday Science Science' }).click();
  await expect(panel(page).getByRole('heading', { name: 'Everyday Science' })).toBeVisible();

  await panel(page).getByRole('radio', { name: 'Hard' }).check();
  await expect(panel(page).getByRole('combobox', { name: 'Rounds', exact: true })).toHaveValue('10');
  await expect(panel(page).getByText(/Only \d+ questions match/)).toHaveCount(0);
  await panel(page).getByText('Rules', { exact: true }).click();
  await panel(page).getByRole('combobox', { name: 'Time per question' }).selectOption('30');
  await expect(panel(page).locator('[data-summary="rules"]')).toHaveText('30 seconds per question');
  await panel(page).getByText('Players', { exact: true }).click();
  await panel(page).getByRole('textbox', { name: 'Name of player 1 (optional)' }).fill('Anna');
  await panel(page).getByText('Display', { exact: true }).click();
  await panel(page).getByRole('radio', { name: 'Facing' }).check();

  await page.reload();
  await expect(panel(page).getByRole('radio', { name: 'Hard' })).toBeChecked();
  await expect(panel(page).locator('[data-summary="display"]')).toHaveText('Facing');
  await panel(page).getByRole('button', { name: 'Start duel' }).click();
  await expect(page).toHaveURL(/quiz=everyday-science&setup=facing/);
  await expect(panel(page)).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Anna' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Player 2' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/play$/);
  await expect(panel(page)).toBeHidden();
});

test('a setup that cannot work on this screen is unavailable, and Start explains itself (LAY-003, LAY-007)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./#/play');
  await page.getByRole('button', { name: 'Everyday Science Science' }).click();
  await expect(panel(page).getByRole('button', { name: 'Start duel' })).toBeInViewport({ ratio: 1 });
  await expect(panel(page).getByRole('button', { name: 'Start duel' })).toBeDisabled();
  await expect(panel(page).getByText(/Rotate the device, enlarge the window/)).toBeVisible();
  await panel(page).getByText('Display', { exact: true }).click();
  await expect(panel(page).getByRole('radio', { name: /Facing/ })).toBeDisabled();
  // Large text: the panel scrolls as a whole, so Start stays reachable.
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await panel(page).getByRole('button', { name: 'Start duel' }).scrollIntoViewIfNeeded();
  await expect(panel(page).getByRole('button', { name: 'Start duel' })).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(panel(page).getByRole('button', { name: 'Start duel' })).toBeEnabled();
});

test('European Capitals selection loads its own first question', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/play');
  await page.getByRole('button', { name: 'European Capitals Geography' }).click();
  await panel(page).getByRole('button', { name: 'Start duel' }).click();
  await expect(page).toHaveURL(/quiz=european-capitals/);
  await page.keyboard.down('ShiftLeft');
  await page.waitForTimeout(550);
  await page.keyboard.up('ShiftLeft');
  await page.keyboard.down('Enter');
  await page.waitForTimeout(550);
  await page.keyboard.up('Enter');
  await expect(page.getByRole('heading', { name: 'Which planet is closest to the Sun?' })).toHaveCount(0, { timeout: 4000 });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows a static message (PLT-012)', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { name: 'FiftyFifty needs JavaScript' })).toBeVisible();
  });
});
