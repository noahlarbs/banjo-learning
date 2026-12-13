import { expect, test } from './test';

test('home page opens under the GitHub Pages path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Banjo catalog');
  // Built modules have no label. Only modules still to come say so.
  const modules = page.locator('ol.modules > li');
  await expect(modules.filter({ hasText: 'Ready' })).toHaveCount(0);
  await expect(modules.filter({ hasText: 'Notes and neck' }).locator('.status')).toHaveCount(0);
  await expect(page.locator('li', { hasText: 'Tune library' }).locator('.status')).toHaveText(
    'Coming',
  );
  expect(errors).toEqual([]);
});
