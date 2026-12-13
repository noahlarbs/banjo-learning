import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'the-major-scale', title: 'The major scale', tabs: 2, drill: 'Find the degree' },
  {
    path: 'degrees-and-interval-names',
    title: 'Degrees and interval names',
    tabs: 2,
    drill: 'Find the interval',
  },
  { path: 'major-pentatonic', title: 'Major pentatonic', tabs: 5, drill: 'Find the degree' },
];

test('the home page lists module 4, ending with major pentatonic', async ({ page }) => {
  await page.goto('./');
  const fourth = page.locator('ol.modules > li[value="4"]');
  await expect(fourth).toContainText('Major scale');
  await expect(fourth.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs, drill } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 4: Major scale');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: drill })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the major scale page follows the key', async ({ page }) => {
  await page.goto('./the-major-scale/?key=G');
  await show(page, 'Neck');
  await expect(page.getByTestId('tones')).toContainText('Notes: G A B C D E F#.');
  await page.locator('label', { hasText: /^D$/ }).click();
  await expect(page.getByTestId('tones')).toContainText('Notes: D E F# G A B C#.');
});

test('the interval names page asks for a perfect 5th first', async ({ page }) => {
  await page.goto('./degrees-and-interval-names/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the interval' });
  await expect(drill.getByTestId('ask')).toHaveText('a perfect 5th (7 half steps)');
  await spot(drill, 'String 1, open').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'Yes. String 1, open is D, 7 half steps above G: a perfect 5th.',
  );
});
