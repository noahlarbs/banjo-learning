import { expect, test } from './test';

test('home page opens under the GitHub Pages path, with no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Theoretically Banjo');
  expect(errors).toEqual([]);
});

test('home page links modules after the theory, not each page', async ({ page }) => {
  await page.goto('./');
  const group = page.locator('.cards > li', {
    has: page.getByRole('heading', { name: 'Playing with others' }),
  });
  await expect(group.getByRole('link', { name: '15. Vamping', exact: true })).toHaveAttribute(
    'href',
    /the-vamp\/$/,
  );
  await expect(group.getByRole('link', { name: 'The vamp', exact: true })).toHaveCount(0);
});
