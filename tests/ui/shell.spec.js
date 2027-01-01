import { test, expect } from '@playwright/test';

// Any failed request, console error or CSP violation fails the test.
test.beforeEach(({ page }) => {
  page.problems = [];
  page.on('console', (message) => { if (message.type() === 'error') page.problems.push(message.text()); });
  page.on('pageerror', (error) => page.problems.push(error.message));
  page.on('requestfailed', (request) => {
    // A reload cancels requests still in flight, such as the favicon.
    if (request.failure().errorText !== 'net::ERR_ABORTED') page.problems.push(`failed: ${request.url()}`);
  });
  page.on('response', (response) => { if (response.status() >= 400) page.problems.push(`${response.status()}: ${response.url()}`); });
});
test.afterEach(({ page }) => expect(page.problems).toEqual([]));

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
  await page.getByRole('link', { name: 'Studio' }).click();
  await settingsButton(page).click();
  await expect(panel(page)).toBeVisible();
  await page.goBack();
  await expect(panel(page)).toBeHidden();
  await expect(page).toHaveURL(/#\/studio$/);
  await expect(settingsButton(page)).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#\/play$/);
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

test('following the lab link from the panel leaves no panel in history', async ({ page }) => {
  await page.goto('./#/play');
  await settingsButton(page).click();
  await panel(page).getByRole('link', { name: 'Open the UI lab' }).click();
  await expect(page.getByRole('heading', { name: 'UI lab' })).toBeVisible();
  await expect(panel(page)).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/#\/play$/);
  await expect(panel(page)).toBeHidden();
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
  await expect(page.getByText('Version: 0.1.0')).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'No quizzes yet' })).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows a static message (PLT-012)', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { name: 'FiftyFifty needs JavaScript' })).toBeVisible();
  });
});
