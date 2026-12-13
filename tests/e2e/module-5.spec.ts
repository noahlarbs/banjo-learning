import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'natural-minor', title: 'The natural minor scale', tabs: 2 },
  { path: 'relative-minor', title: 'Relative minor', tabs: 2 },
  { path: 'minor-pentatonic', title: 'Minor pentatonic', tabs: 2 },
];

test('the home page lists module 5 with its pages', async ({ page }) => {
  await page.goto('./');
  const fifth = page.locator('ol.modules > li[value="5"]');
  await expect(fifth).toContainText('Minor scale');
  await expect(fifth.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 5: Minor scale');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Find the degree' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the minor neck and drill stay in E, whatever key was saved', async ({ page }) => {
  await page.goto('./the-major-scale/?key=D');
  await page.goto('./natural-minor/');
  await show(page, 'Neck');
  await expect(page.getByTestId('tones')).toHaveText(
    'Notes: E F# G A B C D. Degrees: 1 2 b3 4 5 b6 b7.',
  );

  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  await expect(drill).toContainText('Tap a place where you find the 1 in E minor.');
  await spot(drill, 'String 3, open').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'No. String 3, open is G, the b3. Try again.',
  );
  await spot(drill, 'String 4, fret 2').click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. String 4, fret 2 is E, the 1.');
});

test('the minor pentatonic drill asks only its five degrees', async ({ page }) => {
  await page.goto('./minor-pentatonic/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  for (let i = 0; i < 30; i++) {
    await drill.getByRole('button', { name: 'Skip' }).click();
    await expect(drill.getByTestId('ask')).toHaveText(/^(1|b3|4|5|b7)$/);
  }
});
