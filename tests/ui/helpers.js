import { expect } from '@playwright/test';

/** Any failed request, console error or CSP violation fails the test. */
export function failOnProblems(test) {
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
}
