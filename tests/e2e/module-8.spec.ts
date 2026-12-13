import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'seventh-chords', title: '7th chords', tabs: 2 },
  { path: 'sixths-and-ninths', title: '6ths and 9ths', tabs: 2 },
  { path: 'sus-chords', title: 'Sus chords', tabs: 2 },
  { path: 'partial-chords', title: 'Partial chords', tabs: 2 },
];

test('the home page lists module 8 with its pages, and no theory module is coming', async ({
  page,
}) => {
  await page.goto('./');
  const eighth = page.locator('ol.modules > li[value="8"]');
  await expect(eighth).toContainText('Bigger chords');
  await expect(eighth.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
  await expect(page.locator('ol.modules .status')).toHaveCount(0);
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 8: Bigger chords');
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

test('build the chord asks for all four notes of D7', async ({ page }) => {
  await page.goto('./seventh-chords/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Build the chord' });
  await expect(drill.getByTestId('ask')).toHaveText('D7');
  await expect(drill).toContainText('the 1, 3, 5, b7');

  await spot(drill, 'String 4, open').click();
  await spot(drill, 'String 3, fret 2').click();
  await spot(drill, 'String 2, fret 1').click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. C is the b7.');
  await spot(drill, 'String 1, fret 4').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText('Done. D7 is D F# A C.');
});

test('the chord neck shows sus chords', async ({ page }) => {
  await page.goto('./sus-chords/');
  await show(page, 'Neck');
  await expect(page.getByRole('heading', { name: 'Dsus4' })).toBeVisible();
  await expect(page.getByTestId('tones')).toContainText('Notes: D G A. Degrees: 1 4 5.');
  await page.locator('label', { hasText: 'sus2' }).click();
  await expect(page.getByTestId('tones')).toContainText('Notes: D E A. Degrees: 1 2 5.');
});
