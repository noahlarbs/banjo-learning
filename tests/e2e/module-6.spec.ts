import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'building-triads', title: 'Building triads', tabs: 2 },
  { path: 'inversions', title: 'Inversions', tabs: 2 },
  { path: 'three-movable-shapes', title: 'Three movable shapes', tabs: 3 },
];

test('the home page lists module 6 with its pages', async ({ page }) => {
  await page.goto('./');
  const sixth = page.locator('ol.modules > li[value="6"]');
  await expect(sixth).toContainText('Triads');
  await expect(sixth.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 6: Triads');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Build the chord' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('build the chord takes one of each note, by tap and keyboard', async ({ page }) => {
  await page.goto('./building-triads/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Build the chord' });
  await expect(drill.getByTestId('ask')).toHaveText('C major');

  await spot(drill, 'String 1, open').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'No. String 1, open is D, which is not in C major.',
  );
  await spot(drill, 'String 2, fret 1').click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. C is the 1.');
  await spot(drill, 'String 3, fret 5').click();
  await expect(drill.getByTestId('answer')).toContainText('You already have C');
  await spot(drill, 'String 3, open').click();
  await spot(drill, 'String 4, fret 2').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText('Done. C major is C E G.');
  await expect(drill).toContainText('3 right in 5 tries');
  await expect(drill.getByRole('button', { name: 'Next' })).toBeVisible();
});

test('the chord neck switches to minor', async ({ page }) => {
  await page.goto('./building-triads/');
  await show(page, 'Neck');
  await page.locator('label', { hasText: /^minor$/ }).click();
  await expect(page.getByTestId('tones')).toContainText('Notes: C Eb G. Degrees: 1 b3 5.');
});

test('the shape neck moves the D shape to C', async ({ page }) => {
  await page.goto('./three-movable-shapes/');
  await show(page, 'Neck');
  await page.getByRole('combobox', { name: 'Chord' }).selectOption('C');
  await page.locator('label', { hasText: 'D shape' }).click();
  await expect(page.getByTestId('shape')).toHaveText(
    'C chord, D shape: frets 2 0 1 2 on strings 4 3 2 1. The root is on the 2nd string.',
  );
});
