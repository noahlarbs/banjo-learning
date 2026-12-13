import { choose, expect, show, test } from './test';

test('the rolling backup page has every part', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./rolling-backup-g/?key=G');

  await expect(page.locator('section.tab[data-rendered]')).toHaveCount(4);
  await show(page, 'Drill');
  await expect(page.getByRole('region', { name: 'Hear the chord' })).toBeVisible();
  await show(page, 'Neck');
  await expect(page.getByRole('heading', { name: 'G chord, the 1 chord in G' })).toBeVisible();

  const href = await page
    .getByRole('link', { name: 'Print these tabs (PDF)' })
    .getAttribute('href');
  expect((await request.get(href!)).status()).toBe(200);

  await choose(page, 'The 1 4 5 loop');
  const loop = page.getByRole('region', { name: 'The 1 4 5 loop' });
  await loop.getByRole('button', { name: 'Play' }).click();
  await expect(loop).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  expect(errors).toEqual([]);
});
