import { test, expect } from '@playwright/test';
import { FEATURES } from '../../src/app/features.js';
import { SAMPLE_NAMES, SCREENS, SETUPS } from '../../src/ui/views/arena/demo.js';
import { failOnProblems } from './helpers.js';

failOnProblems(test);

const open = (page, params) => page.goto(`./#/arena?${new URLSearchParams({ timers: 'stopped', ...params })}`);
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
      const { minWidth, minHeight } = FEATURES[setup];
      await page.setViewportSize({ width: Math.max(minWidth, 360), height: minHeight });
      await page.goto('./#/lab');
      if (language === 'qps') await page.getByRole('button', { name: 'Pseudo-language' }).click();
      if (language === 'hu') {
        await page.evaluate(() => localStorage.setItem('fiftyfifty:prefs', JSON.stringify({ language: 'hu' })));
        await page.reload();
      }
      // The longest sample is at the warning limit and may need more room than the minimum.
      const samples = SAMPLE_NAMES.filter((name) => name !== 'extreme');
      const states = [
        ...SCREENS.filter((screen) => !['question', 'result'].includes(screen)).map((screen) => [screen, 'short']),
        ...samples.flatMap((sample) => [['question', sample], ['result', sample]]),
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
          const small = [...document.querySelectorAll('.arena button')].filter((box) => box.offsetHeight < 44 || box.offsetWidth < 44).length;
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
  await expect(panel(page, 2).getByRole('heading', { name: 'Incorrect' })).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'Correct' })).toHaveCount(2);

  // A press right after the answer must not skip the result.
  await page.keyboard.press('Enter');
  await expect(panel(page, 2).getByText('Waiting for the other player')).toBeHidden();
  await page.waitForTimeout(650);
  await page.keyboard.press('Enter');
  await expect(panel(page, 2).getByText('Waiting for the other player')).toBeVisible();
  await page.keyboard.press('ShiftLeft');
  await expect(page.getByText('Round 4 of 6').last()).toBeVisible();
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

  await page.keyboard.press('Space', { delay: 1100 });
  await expect(page.getByText('Pause after this round').last()).toBeVisible();
  for (const key of ['KeyW', 'ArrowUp', 'ShiftLeft', 'Enter']) await page.keyboard.press(key);
  await expect(page.getByRole('heading', { name: 'Incorrect' })).toHaveCount(2);
  await page.waitForTimeout(650);
  for (const key of ['ShiftLeft', 'Enter']) await page.keyboard.press(key);
  await expect(page.getByRole('heading', { name: 'Paused' })).toHaveCount(2);
});

test('lab controls change the state, keep their own arrow keys, and close with Back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/lab');
  await page.getByRole('link', { name: 'Open the arena' }).click();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lab controls' }).click();
  const controls = page.getByRole('dialog');
  await controls.getByRole('radio', { name: 'Stopped' }).check();
  await controls.getByRole('radio', { name: 'Countdown' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(controls.getByRole('radio', { name: 'Question', exact: true })).toBeChecked();
  await expect(panel(page, 1).locator('.answer')).toHaveCount(4);
  await page.goBack();
  await expect(controls).toBeHidden();
  await expect(panel(page, 1)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'UI lab' })).toBeVisible();
});
