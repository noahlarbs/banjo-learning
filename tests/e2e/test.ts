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
