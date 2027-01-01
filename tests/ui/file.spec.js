import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test('opening the file directly explains why it cannot run (PLT-002)', async ({ page }) => {
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await expect(page.getByRole('heading', { name: 'FiftyFifty cannot run from a file' })).toBeVisible();
});
