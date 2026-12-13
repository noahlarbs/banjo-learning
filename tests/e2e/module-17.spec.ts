import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'up-the-neck-positions', title: 'Up-the-neck positions', tabs: 2 },
  { path: 'd-shape-licks', title: 'D-shape licks', tabs: 3 },
  { path: 'f-shape-and-barre-licks', title: 'F-shape and barre licks', tabs: 3 },
  { path: 'slow-song-backup', title: 'Slow-song backup', tabs: 2 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 17: Up-the-neck backup');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Find the shape' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('find the shape takes the root, and marks the whole shape', async ({ page }) => {
  await page.goto('./d-shape-licks/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the shape' });
  await expect(drill.getByTestId('ask')).toHaveText('G chord, D shape');

  // G on the 3rd string is the right note, but not where the D shape keeps its root.
  await spot(drill, 'String 3, open').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'String 3, open is G, but the D shape has its root on the 2nd string.',
  );
  await spot(drill, 'String 2, fret 8').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 2, fret 8 is G');
  await expect(drill.locator('.mark')).toHaveCount(4);
  await expect(drill).toContainText('1 right in 2 tries');
});

test('the shape neck shows all three shapes at once', async ({ page }) => {
  await page.goto('./up-the-neck-positions/');
  await show(page, 'Neck');
  await expect(page.getByTestId('shape')).toContainText('every shape that fits');
  // G: barre at 0 and 12, F shape at 5, D shape at 9. Four notes each.
  await expect(
    page.getByRole('group', { name: 'Banjo neck' }).first().locator('.mark'),
  ).toHaveCount(16);
  await page.locator('label', { hasText: 'D shape' }).click();
  await expect(page.getByTestId('shape')).toContainText('frets 9 7 8 9');
});
