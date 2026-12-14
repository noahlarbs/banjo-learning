import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'thumb-and-index', title: 'Thumb and index', tabs: 2, key: false },
  { path: 'scale-boxes', title: 'Scale boxes', tabs: 2, key: false },
  { path: 'single-string-patterns', title: 'Picking patterns', tabs: 2, key: false },
  { path: 'moving-the-box', title: 'Moving the box', tabs: 2, key: true },
];

for (const { path, title, tabs, key } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 14: Single-string style');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(key ? 1 : 0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Find the note' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the box drill only offers notes inside the box', async ({ page }) => {
  await page.goto('./scale-boxes/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the note' });
  await expect(drill.getByTestId('ask')).toHaveText('C');
  await expect(spot(drill, 'String 3, open')).toHaveCount(0);
  await expect(spot(drill, 'String 3, fret 3')).toHaveCount(0);
  await expect(spot(drill, 'String 1, fret 5')).toHaveCount(0);
  await spot(drill, 'String 3, fret 5').click();
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 3, fret 5 is C.');
});

test('picking a key slides the box, with no capo', async ({ page }) => {
  await page.goto('./moving-the-box/?key=G');
  await page.locator('label', { hasText: /^A$/ }).click();
  await show(page, 'Tabs');
  const box = page.getByRole('region', { name: 'The box in any key' });
  await expect(box).toContainText('Moved up 2 frets.');
  await page.locator('label', { hasText: /^F$/ }).click();
  await expect(box).toContainText('Moved down 2 frets.');
});
