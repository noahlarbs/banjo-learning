import { expect, test } from './test';

test('home page opens under the GitHub Pages path, with no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Theoretically Banjo');
  expect(errors).toEqual([]);
});

test('home page lists every module by name, in two columns', async ({ page }) => {
  await page.goto('./');
  const theory = page.locator('section', { has: page.getByRole('heading', { name: 'Theory' }) });
  const playing = page.locator('section', {
    has: page.getByRole('heading', { name: 'Playing the Banjo' }),
  });
  await expect(theory.getByRole('listitem')).toHaveCount(9);
  await expect(playing.getByRole('listitem')).toHaveCount(16);
  await expect(playing.getByRole('heading', { level: 3 })).toHaveText([
    'Technique and style',
    'Playing with others',
    'Making music',
  ]);
  await expect(playing.getByRole('link', { name: '15 Vamping', exact: true })).toHaveAttribute(
    'href',
    /the-vamp\/$/,
  );
  // One link for each module, not for each page.
  await expect(playing.getByRole('link', { name: 'The vamp', exact: true })).toHaveCount(0);
});
