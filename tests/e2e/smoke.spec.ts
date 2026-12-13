import { expect, test } from '@playwright/test';

test('home page opens under the GitHub Pages path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Banjo catalog');
  expect(errors).toEqual([]);
});
