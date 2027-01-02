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

  const control = page.locator('.strip .button').first();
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

test('navigation and commit keys do not pause, even with the pause control focused', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await open(page, { setup: 'sideKeyboard', screen: 'question' });
  await page.locator('.strip .button:not([hidden])').focus();
  for (const key of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']) {
    await page.keyboard.press(key, { delay: 50 });
  }
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await expect(panel(page, 1).getByText('Answer locked')).toBeVisible();
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'question');
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'result');
  await expect(page.getByRole('heading', { name: 'Paused', exact: true })).toHaveCount(0);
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
  // Safari's event clock can fall behind performance.now() after the computer has slept (D-051).
  await page.addInitScript(() => Object.defineProperty(Event.prototype, 'timeStamp', { get: () => 0 }));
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
  const finish = async (screen) => {
    await page.waitForTimeout(650);
    await page.keyboard.press('ShiftLeft');
    await page.keyboard.press('Enter');
    await expect(page.locator(`.panel__body[data-screen="${screen}"]`)).toHaveCount(2);
  };
  const highlight = async (player, text) => {
    const index = await panel(page, player).locator('.answer').evaluateAll(
      (buttons, value) => buttons.findIndex((button) => button.querySelector('.answer__text')?.textContent === value),
      text,
    );
    expect(index).toBeGreaterThanOrEqual(0);
    await page.keyboard.press((player === 1
      ? ['KeyW', 'KeyA', 'KeyD', 'KeyS']
      : ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])[index]);
  };

  await ready();
  const runningHash = new URL(page.url()).hash;
  await page.evaluate(() => { location.hash = '#/play'; });
  await expect(page).toHaveURL((url) => url.hash === runningHash);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'question');
  await page.waitForTimeout(3200);
  await highlight(1, 'Right');
  await highlight(2, 'Right');
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Correct!' })).toHaveCount(2);
  // Panel 2 comes first in the page. Player 1 locked first.
  await expect(page.locator('.panel__points strong')).toHaveText(['+1 point', '+2 points']);
  await expect(page.locator('.panel__earned')).toHaveText(['Correct', 'Correct · First']);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Keep playing', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await finish('final');
  await panel(page, 1).getByRole('button', { name: 'Round review' }).click();
  const review = page.getByRole('dialog');
  await expect(review.getByText('The first answer is correct.', { exact: true })).toBeVisible();
  await expect(review.getByRole('heading', { name: 'Player 1', exact: true })).toBeVisible();
  await expect(review.getByRole('heading', { name: 'Player 2', exact: true })).toBeVisible();
  await expect(review.getByText('Correct · First', { exact: true })).toBeVisible();
  await review.getByRole('button', { name: 'Close', exact: true }).click();

  await panel(page, 1).getByRole('button', { name: 'Rematch' }).click();
  await expect(page.getByRole('heading', { name: 'Player 1' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Player 2' })).toBeVisible();
  await ready();
  await highlight(1, 'Wrong one');
  await highlight(2, 'Wrong one');
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Not quite' })).toHaveCount(2);
  await expect(page.locator('.panel__score')).toHaveText(['0', '0']);
  await finish('suddenReady');
  await expect(page.getByRole('heading', { name: 'Sudden death', exact: true })).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Paused', exact: true })).toHaveCount(0);
  await expect(page.getByText('3 pauses left', { exact: true })).toHaveCount(0);
  const matchHash = new URL(page.url()).hash;
  await page.evaluate(() => { location.hash = '#/play'; });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL((url) => url.hash === matchHash);
  await page.getByRole('button', { name: 'Keep playing', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'suddenReady');
  await page.keyboard.press('KeyW');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await expect(panel(page, 1).getByText('Ready. Waiting for the other player')).toBeVisible();
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'sudden', { timeout: 5000 });
  await expect(page.locator('.arena[data-live]')).toBeVisible();
  await highlight(1, 'Wrong one');
  await page.keyboard.press('ShiftLeft');
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'sudden');
  await highlight(2, 'Right');
  await page.keyboard.press('Enter');
  await expect(panel(page, 2).getByRole('heading', { name: 'You win!' })).toBeVisible();
  await expect(panel(page, 1).getByRole('heading', { name: 'So close!' })).toBeVisible();
  await page.evaluate(() => { location.hash = '#/lab'; });
  await expect(page).toHaveURL(/#\/lab$/);
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.evaluate(() => { location.hash = '#/arena?setup=sideKeyboard&screen=question&timers=stopped'; });
  await expect(page.getByRole('heading', { name: 'Which planet is closest to the Sun?' })).toHaveCount(2);
});

test('fullscreen recovery is keyboard accessible and never covers a live question (UX-022)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    let active = null;
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => active });
    Element.prototype.requestFullscreen = async function () {
      active = this;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
  });
  await page.goto('./#/arena?setup=sideKeyboard&screen=ready&timers=stopped');
  const restore = page.getByRole('button', { name: 'Return to full screen', exact: true });
  await expect(restore).toBeVisible();
  await restore.focus();
  await page.keyboard.press('Enter');
  await expect(restore).toBeHidden();
  await page.evaluate(() => {
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
    document.dispatchEvent(new Event('fullscreenchange'));
  });
  await expect(restore).toBeVisible();
  await page.evaluate(() => { location.hash = '#/arena?setup=sideKeyboard&screen=result&timers=stopped'; });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'result');
  expect(await restore.evaluate((button) => {
    const box = button.getBoundingClientRect();
    return [...document.querySelectorAll('.panel__score, .panel__status')].every((element) => {
      const other = element.getBoundingClientRect();
      return box.right <= other.left || box.left >= other.right || box.bottom <= other.top || box.top >= other.bottom;
    });
  })).toBe(true);
  await page.evaluate(() => { location.hash = '#/arena?setup=sideKeyboard&screen=question&timers=stopped'; });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'question');
  await expect(restore).toBeHidden();
});

const imageQuiz = `# Shapes
format: fiftyfifty/1
id: fixture
language: en
category: science

---

## Q1
difficulty: 1

Which shape?

![A blue shape](images/shape.svg)

- [x] ![A blue square](images/shape.svg) Square
- [ ] Circle
- [ ] Triangle
- [ ] Oval`;

const shapeSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect width="20" height="20" fill="blue"/></svg>';
const gradientSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
  <defs>
    <linearGradient id="color"><stop offset="0" stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient>
    <clipPath id="clip"><circle cx="10" cy="10" r="10"/></clipPath>
    <rect id="square" width="20" height="20"/>
  </defs>
  <use href="#square" fill="url(#color)" clip-path="url(#clip)"/>
  <text x="1" y="12">A</text>
</svg>`;
// A 2×2 blue image generated for this test.
const avifImage = 'AAAAIGZ0eXBhdmlmAAAAAE1pUHJhdmlmbWlhZm1pZjEAAAEhbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAAAOcGl0bQAAAAAAAQAAACNpaW5mAAAAAAABAAAAFWluZmUCAAAAAAEAAGF2MDEAAAAAgWlwcnAAAABgaXBjbwAAABNjb2xybmNseAACAAIABoAAAAAMY2xsaQDLAEAAAAAUaXNwZQAAAAAAAAACAAAAAgAAAAlpcm90AAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAAZaXBtYQAAAAAAAAABAAEGgQIDBYaEAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAAVEAAAAmAAAAAW1kYXQAAAAAAAAANhIACgwAAAAABn/8CBAQNCAyFBABkgAIIIIgAGjTBWO5zxdeYfqg';
const avifWithLateBrand = (() => {
  const original = Buffer.from(avifImage, 'base64');
  const extraBrands = Buffer.from('mif1'.repeat(5));
  const result = Buffer.concat([original.subarray(0, 20), extraBrands, original.subarray(20)]);
  result.writeUInt32BE(original.readUInt32BE(0) + extraBrands.length, 0);
  result.write('mif1', 8);
  const offset = result.indexOf('iloc') + 18;
  result.writeUInt32BE(result.readUInt32BE(offset) + extraBrands.length, offset);
  return result.toString('base64');
})();
const avifWithExtendedFtyp = (() => {
  const original = Buffer.from(avifImage, 'base64');
  const result = Buffer.concat([original.subarray(0, 8), Buffer.alloc(8), original.subarray(8)]);
  result.writeUInt32BE(1, 0);
  result.writeBigUInt64BE(BigInt(original.readUInt32BE(0) + 8), 8);
  const offset = result.indexOf('iloc') + 18;
  result.writeUInt32BE(result.readUInt32BE(offset) + 8, offset);
  return result.toString('base64');
})();

for (const [type, avif] of [
  ['image/png'], ['image/jpeg'], ['image/webp'], ['image/avif', avifImage],
  ['image/avif', avifWithLateBrand], ['image/avif', avifWithExtendedFtyp],
]) {
  const description = avif === avifWithLateBrand ? 'image/avif with a late compatible brand'
    : avif === avifWithExtendedFtyp ? 'image/avif with an extended ftyp box' : type;
  test(`quiz images recognise and decode ${description} by content (CNT-020)`, async ({ page }) => {
    await page.goto('./#/lab');
    const data = avif ?? await page.evaluate((mime) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 2;
      const context = canvas.getContext('2d');
      context.fillStyle = 'blue';
      context.fillRect(0, 0, 2, 2);
      return canvas.toDataURL(mime);
    }, type);
    if (type !== 'image/avif') expect(data.startsWith(`data:${type};base64,`)).toBe(true);
    const base64 = type === 'image/avif' ? data : data.split(',')[1];
    await page.route('**/quizzes/fixture/images/probe', (route) => route.fulfill({
      contentType: 'application/octet-stream', body: Buffer.from(base64, 'base64'),
    }));
    const result = await page.evaluate(async () => {
      const { loadQuizImages } = await import('./src/platform/quiz-images.js');
      const createObjectURL = URL.createObjectURL;
      let mime;
      URL.createObjectURL = (blob) => {
        mime = blob.type;
        return createObjectURL.call(URL, blob);
      };
      try {
        const loaded = await loadQuizImages({ language: 'en', questions: [{ prompt: { image: 'images/probe', alt: 'Blue' }, answers: [] }] }, 'fixture/quiz.md');
        const image = new Image();
        image.src = loaded.quiz.questions[0].prompt.image;
        await image.decode();
        const result = { type: mime, width: image.naturalWidth, height: image.naturalHeight };
        loaded.release();
        return result;
      } finally {
        URL.createObjectURL = createObjectURL;
      }
    });
    expect(result).toEqual({ type, width: 2, height: 2 });
  });
}

test('a quiz loads a Unicode image filename and a safe SVG with local definitions', async ({ page }) => {
  await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
  await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({
    contentType: 'text/markdown', body: imageQuiz.replaceAll('images/shape.svg', 'images/zászló%20kék.svg'),
  }));
  let requested = '';
  await page.route('**/quizzes/fixture/images/**', (route) => {
    requested = route.request().url();
    return route.fulfill({ contentType: 'image/svg+xml', body: gradientSvg });
  });
  await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
  expect(new URL(requested).pathname).toContain('z%C3%A1szl%C3%B3%20k%C3%A9k.svg');
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'question', { timeout: 5000 });
  await expect(page.locator('.arena[data-live]')).toBeVisible({ timeout: 5000 });
  for (const [player, answer] of [[1, 'Square'], [2, 'Circle']]) {
    const index = await panel(page, player).locator('.answer').evaluateAll(
      (buttons, value) => buttons.findIndex((button) => button.querySelector('.answer__text')?.textContent === value), answer);
    await page.keyboard.press((player === 1 ? ['KeyW', 'KeyA', 'KeyD', 'KeyS'] : ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])[index]);
    await page.keyboard.press(player === 1 ? 'ShiftLeft' : 'Enter');
  }
  await page.waitForTimeout(650);
  await page.keyboard.press('ShiftLeft');
  await page.keyboard.press('Enter');
  await expect(page.locator('.arena')).toHaveAttribute('data-screen', 'final');
  await panel(page, 1).getByRole('button', { name: 'Round review' }).click();
  const review = page.getByRole('dialog');
  await expect(review.getByRole('img', { name: 'A blue shape', exact: true })).toBeVisible();
  await expect(review.getByRole('img', { name: 'A blue square', exact: true })).toHaveCount(2);
  expect(await review.locator('img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await review.evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth)).toBe(true);
});

test('the image loader rejects a traversal path before requesting it (CNT-022)', async ({ page }) => {
  await page.goto('./#/lab');
  let requested = false;
  await page.route('**/quizzes/**', (route) => {
    requested = true;
    return route.fulfill({ status: 200, body: shapeSvg });
  });
  const rejected = await page.evaluate(async () => {
    const { loadQuizImages, QuizImageError } = await import('./src/platform/quiz-images.js');
    try {
      await loadQuizImages({ language: 'en', questions: [{ prompt: { image: 'images/%2e%2e/secret.svg', alt: 'Shape' }, answers: [] }] }, 'fixture/quiz.md');
      return false;
    } catch (error) {
      return error instanceof QuizImageError;
    }
  });
  expect(rejected).toBe(true);
  expect(requested).toBe(false);
});

for (const [description, content] of [
  ['external use', '<use href="https://example.com/image.svg#shape"/>'],
  ['external paint', '<rect fill="url(https://example.com/image.svg#color)"/>'],
  ['escaped paint', '<rect fill="u\\72l(external.svg#color)"/>'],
  ['relative base', '<g xml:base="other.svg"><use href="#shape"/></g>'],
  ['event handler', '<rect onload="alert(1)"/>'],
  ['embedded HTML', '<foreignObject><p xmlns="http://www.w3.org/1999/xhtml">Hi</p></foreignObject>'],
]) {
  test(`a quiz rejects an SVG containing ${description} (CNT-024)`, async ({ page }) => {
    await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
    await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
    await page.route('**/quizzes/fixture/images/shape.svg', (route) => route.fulfill({
      contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">${content}</svg>`,
    }));
    await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
    await expect(page.getByRole('alert')).toContainText('The quiz images could not be loaded or decoded.');
  });
}

for (const [size, accepted] of [[2_000_000, true], [2_000_001, false]]) {
  test(`a ${size}-byte image ${accepted ? 'meets' : 'exceeds'} the size limit (CNT-023)`, async ({ page }) => {
    await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
    await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
    await page.route('**/quizzes/fixture/images/shape.svg', (route) => route.fulfill({
      contentType: 'image/svg+xml', body: shapeSvg.padEnd(size, ' '),
    }));
    await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
    if (accepted) await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
    else await expect(page.getByRole('alert')).toContainText('The quiz images could not be loaded or decoded.');
  });
}

for (const [width, accepted] of [[4096, true], [4097, false]]) {
  test(`an image ${width} pixels wide ${accepted ? 'meets' : 'exceeds'} the dimension limit (CNT-023)`, async ({ page }) => {
    await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
    await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
    await page.route('**/quizzes/fixture/images/shape.svg', (route) => route.fulfill({
      contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="1"><rect width="${width}" height="1"/></svg>`,
    }));
    await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
    if (accepted) await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
    else await expect(page.getByRole('alert')).toContainText('The quiz images could not be loaded or decoded.');
  });
}

test('the built-in capitals quiz displays its decoded flag on both sides', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0.999; });
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/arena?quiz=european-capitals&setup=sideKeyboard');
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.getByRole('heading', { name: 'What is the capital of the country whose flag is shown?' })).toHaveCount(2, { timeout: 5000 });
  await expect(page.getByAltText('Three horizontal stripes: red, white and green')).toHaveCount(2);
  expect(await page.getByAltText('Three horizontal stripes: red, white and green').evaluateAll(
    (images) => images.every((image) => image.complete && image.naturalWidth > 0),
  )).toBe(true);
  const stripes = await page.getByAltText('Three horizontal stripes: red, white and green').first().evaluate((image) => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    return [1 / 6, 1 / 2, 5 / 6].map((fraction) => [
      ...context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height * fraction), 1, 1).data,
    ]);
  });
  expect(stripes).toEqual([[206, 41, 57, 255], [255, 255, 255, 255], [71, 112, 80, 255]]);
});

test('real quiz images are decoded before play and appear in both panels (GAME-024)', async ({ page }) => {
  await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
  await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
  let releaseImage;
  const imageAvailable = new Promise((resolve) => { releaseImage = resolve; });
  await page.route('**/quizzes/fixture/images/shape.svg', async (route) => {
    await imageAvailable;
    await route.fulfill({ contentType: 'image/svg+xml', body: shapeSvg });
  });
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
  await expect(page.getByRole('status')).toContainText('Loading the quiz');
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toHaveCount(0);
  releaseImage();
  await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toBeVisible();
  await page.keyboard.press('ShiftLeft', { delay: 600 });
  await page.keyboard.press('Enter', { delay: 600 });
  await expect(page.getByRole('heading', { name: 'Which shape?' })).toHaveCount(2, { timeout: 5000 });
  await expect(page.locator('.panel__image img')).toHaveCount(2);
  await expect(page.locator('.answer__image img')).toHaveCount(2);
  expect(await page.locator('.panel__image img, .answer__image img').evaluateAll(
    (images) => images.every((image) => image.complete && image.naturalWidth > 0),
  )).toBe(true);
  await expect(panel(page, 1).getByRole('button', { name: 'Square' })).toBeVisible();
});

test('leaving while a quiz image loads does not reopen the match', async ({ page }) => {
  await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
  await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
  let releaseImage;
  const imageAvailable = new Promise((resolve) => { releaseImage = resolve; });
  await page.route('**/quizzes/fixture/images/shape.svg', async (route) => {
    await imageAvailable;
    await route.fulfill({ contentType: 'image/svg+xml', body: shapeSvg });
  });
  await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
  await expect(page.getByRole('status')).toContainText('Loading the quiz');
  await page.evaluate(() => { location.hash = '#/play'; });
  await expect(page.getByRole('heading', { name: 'Start a duel' })).toBeVisible();
  const response = page.waitForResponse('**/quizzes/fixture/images/shape.svg');
  releaseImage();
  await response;
  await expect(page).toHaveURL(/#\/play$/);
  await expect(page.getByRole('heading', { name: 'Start a duel' })).toBeVisible();
});

test('while images load, an unsupported arena explains itself and recovers on resize (LAY-007)', async ({ page }) => {
  await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
  await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
  let releaseImage;
  const imageAvailable = new Promise((resolve) => { releaseImage = resolve; });
  await page.route('**/quizzes/fixture/images/shape.svg', async (route) => {
    await imageAvailable;
    await route.fulfill({ contentType: 'image/svg+xml', body: shapeSvg });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./#/arena?quiz=fixture&setup=facing');
  await expect(page.getByText('It needs an area at least 360 px wide.')).toBeVisible();
  await expect(page.getByText('It needs an area at least 620 px tall.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play' })).toHaveAttribute('href', '#/play');
  await page.setViewportSize({ width: 800, height: 520 });
  await expect(page.getByRole('link', { name: 'Side by side, keyboard' }))
    .toHaveAttribute('href', '#/arena?quiz=fixture&setup=sideKeyboard');
  await page.setViewportSize({ width: 360, height: 620 });
  await expect(page.getByRole('status')).toContainText('Loading the quiz');
  releaseImage();
  await expect(page.getByRole('button', { name: 'Hold to get ready' })).toHaveCount(2);
});

for (const setup of SETUPS) {
  test(`real prompt and answer images fit the ${setup} minimum (LAY-004–007)`, async ({ page }) => {
    await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
    await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
    await page.route('**/quizzes/fixture/images/shape.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: shapeSvg }));
    const { minWidth, minHeight } = FEATURES[setup];
    await page.setViewportSize({ width: minWidth, height: minHeight });
    await page.goto(`./#/arena?quiz=fixture&setup=${setup}`);
    const holds = [1, 2].map((player) => panel(page, player).locator('.hold'));
    await expect(holds[0]).toBeVisible();
    if (setup === 'sideKeyboard') {
      await page.keyboard.press('ShiftLeft', { delay: 600 });
      await page.keyboard.press('Enter', { delay: 600 });
    } else {
      for (const hold of holds) {
        await hold.hover();
        await page.mouse.down();
        await page.waitForTimeout(550);
        await page.mouse.up();
      }
    }
    await expect(page.getByRole('heading', { name: 'Which shape?' })).toHaveCount(2, { timeout: 5000 });
    await expect(page.locator('.panel__image img')).toHaveCount(2);
    await expect(page.locator('.answer__image img')).toHaveCount(2);
    expect(await page.locator('.panel__body').evaluateAll((bodies) => bodies.every(
      (body) => body.scrollWidth <= body.clientWidth + 1 && body.scrollHeight <= body.clientHeight + 1,
    ))).toBe(true);
  });
}

for (const [description, body] of [
  ['damaged', 'not an image'],
  ['unsafe SVG', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><script>alert(1)</script></svg>'],
]) {
  test(`a ${description} quiz image shows an error instead of starting the demo (CNT-020, CNT-024)`, async ({ page }) => {
    await page.route('**/quizzes/index.json', (route) => route.fulfill({ json: [{ id: 'fixture', path: 'fixture/quiz.md' }] }));
    await page.route('**/quizzes/fixture/quiz.md', (route) => route.fulfill({ contentType: 'text/markdown', body: imageQuiz }));
    await page.route('**/quizzes/fixture/images/shape.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body }));
    await page.goto('./#/arena?quiz=fixture&setup=sideKeyboard');
    await expect(page.getByRole('alert')).toContainText('The quiz images could not be loaded or decoded.');
    await expect(page.getByRole('button', { name: 'Hold Shift to get ready' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Choose another quiz' }).click();
    await expect(page).toHaveURL(/#\/play$/);
  });
}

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
