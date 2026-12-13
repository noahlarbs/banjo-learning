import { choose, expect, show, test } from './test';

test('the major pentatonic page has every part, in any key', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.getByRole('link', { name: 'Major pentatonic' }).click();

  await expect(page.locator('section.tab')).toHaveCount(5);
  await expect(page.locator('section.tab[data-rendered]')).toHaveCount(5);
  await show(page, 'Drill');
  await expect(page.getByRole('region', { name: 'Find the degree' })).toBeVisible();

  const href = await page
    .getByRole('link', { name: 'Print these tabs (PDF)' })
    .getAttribute('href');
  expect((await request.get(href!)).status()).toBe(200);

  await page.locator('label', { hasText: /^A$/ }).click();
  await show(page, 'Tabs');
  await expect(page.getByRole('region', { name: 'Plain scale' })).toContainText('capo on fret 2');
  await choose(page, 'Up the neck');
  const up = page.getByRole('region', { name: 'Up the neck' });
  await expect(up).toContainText('Moved up 2 frets.');

  // Up the neck starts on the 1, so in A its first note is A3 (57).
  await up.getByRole('button', { name: 'Play' }).click();
  await expect(up).toHaveAttribute('data-notes', /^57 59 61 /, { timeout: 15_000 });
  expect(errors).toEqual([]);
});
