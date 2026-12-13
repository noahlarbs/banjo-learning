import { test as base } from '@playwright/test';

// Some sandboxes only let Chromium run as one process. That kind of browser dies when its first
// page closes, so there each test gets its own browser. Everywhere else this changes nothing.
export const test = process.env.BROWSER_SINGLE_PROCESS
  ? base.extend({
      context: async (
        { playwright, baseURL, viewport, userAgent, deviceScaleFactor, isMobile, hasTouch },
        use,
      ) => {
        const browser = await playwright.chromium.launch({ args: ['--single-process'] });
        const context = await browser.newContext({
          baseURL,
          viewport,
          userAgent,
          deviceScaleFactor,
          isMobile,
          hasTouch,
        });
        await use(context);
        await browser.close();
      },
    })
  : base;

export { expect } from '@playwright/test';

/** Narrow screens show one part of a topic page at a time. This picks it, where there is a choice. */
export async function show(page: import('@playwright/test').Page, part: string): Promise<void> {
  const button = page.locator('.views button', { hasText: part });
  if (await button.isVisible()) await button.click();
}

/** Topic pages show one tab at a time. */
export async function choose(page: import('@playwright/test').Page, tab: string): Promise<void> {
  await show(page, 'Tabs');
  await page
    .getByRole('group', { name: 'Choose a tab' })
    .getByRole('button', { name: tab, exact: true })
    .click();
}
