import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'counting-frets', title: 'Counting frets', tabs: 2 },
  { path: 'major-and-minor-thirds', title: 'Major and minor thirds', tabs: 2 },
];

test('the home page lists module 3 with its pages', async ({ page }) => {
  await page.goto('./');
  const third = page.locator('ol.modules > li[value="3"]');
  await expect(third).toContainText('Intervals');
  await expect(third.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 3: Intervals');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('heading', { level: 2, name: 'On the neck' })).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Find the interval' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('find the interval works by tap and by keyboard', async ({ page }) => {
  await page.goto('./major-and-minor-thirds/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the interval' });
  await expect(drill.getByTestId('root')).toHaveText('G');
  await expect(drill.getByTestId('ask')).toHaveText('a major 3rd (4 half steps)');

  await spot(drill, 'String 2, fret 1').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'No. String 2, fret 1 is C, 5 half steps up: perfect 4th. Try again.',
  );
  await spot(drill, 'String 3, fret 4').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText(
    'Yes. String 3, fret 4 is B, 4 half steps above G: a major 3rd.',
  );
  await expect(drill).toContainText('1 right in 2 tries');

  await drill.getByRole('button', { name: 'Next' }).click();
  await expect(drill.getByTestId('ask')).toHaveText('a minor 3rd (3 half steps)');
});

test('find the interval warns about the octave and notes below', async ({ page }) => {
  await page.goto('./counting-frets/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the interval' });
  await expect(drill.getByTestId('ask')).toHaveText('4 half steps');
  await spot(drill, 'String 1, fret 9').click();
  await expect(drill.getByTestId('answer')).toContainText('too high by an octave');
  await spot(drill, 'String 4, open').click();
  await expect(drill.getByTestId('answer')).toContainText('not above G');
});

test('the interval neck switches between half steps and names', async ({ page }) => {
  await page.goto('./counting-frets/');
  await show(page, 'Neck');
  const neck = page.getByRole('group', { name: 'Banjo neck' }).first();
  const majorThird = neck.locator('.mark text', { hasText: /^M3$/ });
  await expect(majorThird).toHaveCount(0);
  await page.locator('label', { hasText: 'Names' }).click();
  await expect(majorThird.first()).toBeVisible();
});
