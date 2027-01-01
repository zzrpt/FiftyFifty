import { test, expect } from '@playwright/test';
import { FEATURES } from '../../src/app/features.js';
import { SAMPLE_NAMES, SCREENS, SETUPS } from '../../src/ui/views/arena/demo.js';
import { failOnProblems } from './helpers.js';

failOnProblems(test);

const open = async (page, params) => {
  await page.goto(`./#/arena?${new URLSearchParams({ timers: 'stopped', ...params })}`);
  // Questions accept input only after their reveal (UX-011).
  if (params.screen === 'question') await page.locator('.arena[data-live], .arena__fallback').first().waitFor();
};
const panel = (page, player) => page.locator(`.panel--${player}`);
const answer = (page, player, text) => panel(page, player).getByRole('button', { name: text });

/** Dispatches a touch or pen event at the centre of an element, as one of several simultaneous pointers. */
const pointer = (locator, type, pointerId, offset = [0, 0]) => locator.evaluate((element, { type, pointerId, offset }) => {
  const box = element.getBoundingClientRect();
  element.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId, pointerType: 'touch', button: 0,
    clientX: box.x + box.width / 2 + offset[0], clientY: box.y + box.height / 2 + offset[1],
  }));
}, { type, pointerId, offset });

for (const language of ['en', 'hu', 'qps']) {
  for (const setup of SETUPS) {
    test(`${setup} in ${language}: every screen fits at the minimum size, equal for both players (LAY-004–007)`, async ({ page }) => {
      // Animations would change what is measured.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const { minWidth, minHeight } = FEATURES[setup];
      await page.setViewportSize({ width: Math.max(minWidth, 360), height: minHeight });
      await page.goto('./#/lab');
      if (language === 'qps') await page.getByRole('button', { name: 'Pseudo-language' }).click();
      if (language === 'hu') {
        await page.evaluate(() => localStorage.setItem('fiftyfifty:prefs', JSON.stringify({ language: 'hu' })));
        await page.reload();
      }
      const states = [
        ...SCREENS.filter((screen) => !['question', 'result'].includes(screen)).map((screen) => [screen, 'short']),
        ...SAMPLE_NAMES.flatMap((sample) => [['question', sample], ['result', sample]]),
      ];
      for (const [screen, sample] of states) {
        await page.evaluate((hash) => { location.hash = hash; }, `#/arena?setup=${setup}&screen=${screen}&sample=${sample}&timers=stopped`);
        const expected = `.panel__body[data-screen="${screen}"]`;
        await expect(page.locator(expected), `${screen}, ${sample}`).toHaveCount(2);
        const found = await page.evaluate(() => {
          const sizes = [...document.querySelectorAll('.panel')].map(({ offsetWidth, offsetHeight }) => [offsetWidth, offsetHeight]);
          const type = [...document.querySelectorAll('.panel__body')].map(({ dataset }) => `${dataset.step}/${dataset.columns}`);
          const clipped = [...document.querySelectorAll('.panel__body, .strip, .button')]
            .filter((box) => box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)
            .map((box) => box.className);
          const small = [...document.querySelectorAll('.arena button')].filter((box) => box.offsetWidth).filter((box) => box.offsetHeight < 44 || box.offsetWidth < 44).length;
          return { sizes, type, clipped, small };
        });
        expect(found.clipped, `${screen}, ${sample}`).toEqual([]);
        expect(found.small, `${screen}, ${sample}`).toBe(0);
        expect(found.sizes[0]).toEqual(found.sizes[1]);
        expect(found.type[0]).toBe(found.type[1]);
      }
    });
  }
}

test('below the minimum the arena explains itself and recovers on resize (LAY-007, LAY-015)', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, { setup: 'facing', screen: 'question' });
  await expect(page.getByText('It needs an area at least 620 px tall.')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(panel(page, 1).getByRole('heading')).toBeVisible();
});

test('pause: holding the control immediately drops the ongoing round', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await open(page, { setup: 'sideKeyboard', screen: 'question', timers: 'running' });

  const control = page.locator('.strip .button');
  await pointer(control, 'pointerdown', 1);
  await page.waitForTimeout(550);
  await pointer(control, 'pointerup', 1);
  await expect(page.getByRole('heading', { name: 'Paused' })).toHaveCount(2);
});

test('touch: both players press at once, sliding off cancels, and a lock hides the choice (INP-001–003, GAME-028)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await open(page, { setup: 'facing', screen: 'question' });
  const mine = answer(page, 1, 'Mars');
  const theirs = answer(page, 2, 'Venus');
  await pointer(mine, 'pointerdown', 1);
  await pointer(theirs, 'pointerdown', 2);
  await expect(page.locator('.answer[data-pressed]')).toHaveCount(2);

  await pointer(mine, 'pointerup', 1, [0, 200]);
  await expect(panel(page, 1).getByText('Answer locked')).toBeHidden();

  const before = await theirs.boundingBox();
  await pointer(mine, 'pointerdown', 3);
  await pointer(mine, 'pointerup', 3);
  await expect(panel(page, 1).getByText('Answer locked')).toBeVisible();
  const states = await panel(page, 1).locator('.answer').evaluateAll((tiles) => tiles.map((tile) => `${tile.dataset.state} ${tile.hasAttribute('data-pressed')}`));
  expect(new Set(states)).toEqual(new Set(['locked false']));

  // The other player's press survives the first player's commit.
  await expect(theirs).toHaveAttribute('data-pressed', '');
  expect(await theirs.boundingBox()).toEqual(before);
  await pointer(theirs, 'pointerup', 2);
  await expect(panel(page, 2).getByRole('heading', { name: 'Not quite' })).toBeVisible();
});

test('touch: a press from before the reveal never counts, and a tap on the very edge does (GAME-026, INP-001)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/lab');
  await page.evaluate(() => { location.hash = '#/arena?setup=facing&screen=question&timers=stopped'; });
  const tile = answer(page, 1, 'Mars');
  await pointer(tile, 'pointerdown', 1);
  await expect(page.locator('.arena')).not.toHaveAttribute('data-live', '');
  await page.locator('.arena[data-live]').waitFor();
  await pointer(tile, 'pointerup', 1);
  await expect(panel(page, 1).getByText('Answer locked')).toBeHidden();

  await page.waitForTimeout(300);
  const at = await tile.evaluate((element) => { const box = element.getBoundingClientRect(); return [box.x + box.width / 2, box.y + 2]; });
  for (const type of ['pointerdown', 'pointerup']) {
    await tile.evaluate((element, [type, x, y]) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 2, pointerType: 'touch', clientX: x, clientY: y })), [type, ...at]);
  }
  await expect(panel(page, 1).getByText('Answer locked')).toBeVisible();
});

test('keyboard: diamond, hint, simultaneous locks, guarded continue (INP-010, 020–023, GAME-056)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await open(page, { setup: 'sideKeyboard', screen: 'question' });
  await expect(page.locator('.answer[data-state="highlighted"]')).toHaveCount(0);
  await page.keyboard.press('ShiftLeft');
  await expect(panel(page, 1).getByText('Choose a direction first')).toBeVisible();

  await page.keyboard.press('KeyD');
  await page.keyboard.press('ArrowDown');
  await expect(answer(page, 1, 'Mercury')).toHaveAttribute('data-state', 'highlighted');
  await expect(answer(page, 2, 'Mercury')).toHaveAttribute('data-state', 'highlighted');
  await page.keyboard.press('ShiftLeft');
  await expect(panel(page, 1).getByText('Answer locked')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Correct!' })).toHaveCount(2);

  // A press right after the answer must not skip the result.
  await page.keyboard.press('Enter');
  await expect(panel(page, 2).getByText('Waiting for the other player')).toBeHidden();
  await page.waitForTimeout(650);
  await page.keyboard.press('Enter');
  await expect(panel(page, 2).getByText('Waiting for the other player')).toBeVisible();
  await page.keyboard.press('ShiftLeft');
  await expect(page.locator('.panel--1 .panel__status')).toContainText('4/9');
});

test('a match runs from Ready to the first result, and a requested pause follows it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await open(page, { setup: 'sideKeyboard', timers: 'running' });
  await page.keyboard.press('ShiftLeft');
  await expect(panel(page, 1).getByText('Ready. Waiting')).toBeHidden();
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await expect(panel(page, 1).getByText('Ready. Waiting for the other player')).toBeVisible();
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.getByText('Get ready')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Which planet' })).toHaveCount(2, { timeout: 4000 });

  await page.keyboard.down('Space');
  await page.waitForTimeout(550);
  await page.keyboard.up('Space');
  await expect(page.getByRole('heading', { name: 'Paused' })).toHaveCount(2);
});

test('real match: slow answers, final, rematch and choosing another quiz (GAME-040, GAME-081)', async ({ page }) => {
  await page.route('**/quizzes/index.json', (route) => route.fulfill({
    json: [{ id: 'fixture', path: 'fixture/quiz.md' }],
  }));
  await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({
    contentType: 'text/markdown',
    body: `# Fixture
format: fiftyfifty/1
id: fixture
language: en
category: science

---

## Q1
difficulty: 1

What is correct?

- [x] Right
- [ ] Wrong one
- [ ] Wrong two
- [ ] Wrong three

> The first answer is correct.`,
  }));
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');

  const ready = async () => {
    await expect(panel(page, 1).getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
    await page.keyboard.press('ShiftLeft', { delay: 600 });
    await expect(panel(page, 1).getByText('Ready. Waiting for the other player')).toBeVisible();
    await page.keyboard.press('Enter', { delay: 600 });
    await expect(page.locator('.panel__body[data-screen="question"]')).toHaveCount(2, { timeout: 5000 });
    await expect(page.locator('.arena[data-live]')).toBeVisible({ timeout: 5000 });
  };
  const finish = async () => {
    await page.waitForTimeout(650);
    await page.keyboard.press('ShiftLeft');
    await page.keyboard.press('Enter');
    await expect(page.locator('.panel__body[data-screen="tie"]')).toHaveCount(2);
  };

  await ready();
  await page.waitForTimeout(3200);
  await page.keyboard.press('KeyD');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Correct!' })).toHaveCount(2);
  await expect(page.locator('.panel__points strong')).toHaveText(['+1 point', '+1 point']);
  await expect(page.locator('.panel__earned')).toHaveText(['Correct', 'Correct']);
  await finish();

  await panel(page, 1).getByRole('button', { name: 'Rematch' }).click();
  await expect(page.getByRole('heading', { name: 'Player 1' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Player 2' })).toBeVisible();
  await ready();
  await page.keyboard.press('KeyW');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Not quite' })).toHaveCount(2);
  await expect(page.locator('.panel__score')).toHaveText(['0', '0']);
  await finish();
  await panel(page, 1).getByRole('button', { name: 'Choose another quiz' }).click();
  await expect(page).toHaveURL(/#\/play$/);
  await page.evaluate(() => { location.hash = '#/arena?setup=sideKeyboard&screen=question&timers=stopped'; });
  await expect(page.getByRole('heading', { name: 'Which planet is closest to the Sun?' })).toHaveCount(2);
});

test('the lab opens a chosen screen, and Back returns to it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/lab');
  await page.getByRole('radio', { name: 'Side by side, keyboard' }).check();
  await page.getByRole('radio', { name: 'Result' }).check();
  await page.getByRole('radio', { name: 'Stopped' }).check();
  await page.getByRole('link', { name: 'Open this screen' }).click();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(panel(page, 1).getByRole('heading', { name: 'Correct!' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'UI lab' })).toBeVisible();
});

test('touch: overlapping Continue taps from both players count (INP-002, GAME-054)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await open(page, { setup: 'facing', screen: 'result' });
  const buttons = [1, 2].map((player) => panel(page, player).getByRole('button', { name: 'Continue' }));
  await page.waitForTimeout(650);
  await pointer(buttons[0], 'pointerdown', 1);
  await pointer(buttons[1], 'pointerdown', 2);
  await pointer(buttons[0], 'pointerup', 1);
  await expect(panel(page, 1).getByText('Waiting for the other player')).toBeVisible();
  await pointer(buttons[1], 'pointerup', 2);
  await expect(page.locator('.panel--1 .panel__status')).toContainText('4/9');
});

test('redrawing keeps the clock, and losing the minimum size voids the round (GAME-029, 070)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await open(page, { setup: 'facing', screen: 'question', timers: 'running' });
  const seconds = async () => Number(await panel(page, 1).locator('.timer__seconds').textContent());
  await expect.poll(seconds).toBeLessThan(14);
  await page.evaluate(() => window.dispatchEvent(new Event('languagechange')));
  expect(await seconds()).toBeLessThan(14);

  await page.setViewportSize({ width: 664, height: 390 });
  await expect(page.getByText('Rotate your device.').or(page.getByText('Enlarge the window'))).toBeVisible();
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page.getByRole('heading', { name: 'Paused' })).toHaveCount(2);
});

test('200% text: a desktop can still get ready (LAY-006)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./#/lab');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.evaluate(() => { location.hash = '#/arena?setup=sideKeyboard&screen=ready'; });
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
});

test('pauses: the match says when none are left, and Leave works by keyboard (GAME-061)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await open(page, { setup: 'sideKeyboard', screen: 'pause', timers: 'running' });
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.down('Enter');
  await expect(page.getByRole('heading', { name: 'Which planet' })).toHaveCount(2, { timeout: 6000 });
  await open(page, { setup: 'sideKeyboard', screen: 'pause' });
  while (!(await page.getByRole('button', { name: 'Leave match' }).evaluate((element) => element === document.activeElement))) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Leave match' }).last().click();
  await expect(page.getByRole('heading', { name: 'UI lab' })).toBeVisible();
});
