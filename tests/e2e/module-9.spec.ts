import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'modes-in-plain-words', title: 'Modes in plain words', tabs: 0 },
  { path: 'mixolydian', title: 'Mixolydian', tabs: 2 },
  { path: 'dorian', title: 'Dorian', tabs: 2 },
  { path: 'all-seven-modes', title: 'All seven modes', tabs: 1 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 9: Modes');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    // The site says "root note", never "home".
    await expect(page.locator('main')).not.toContainText(/\bhome\b/i);
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Find the degree' })).toBeVisible();
    expect(errors).toEqual([]);

    if (tabs) {
      await show(page, 'Tabs');
      await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
      const href = await page
        .getByRole('link', { name: 'Print these tabs (PDF)' })
        .getAttribute('href');
      expect((await request.get(href!)).status()).toBe(200);
    }
  });
}

test('the mode neck shows one set of notes with seven root notes', async ({ page }) => {
  await page.goto('./all-seven-modes/');
  await show(page, 'Neck');
  const modes = page.getByRole('region', { name: 'Seven modes' });
  await expect(modes.getByTestId('mode')).toContainText(
    'A Dorian: A B C D E F# G. Degrees: 1 2 b3 4 5 6 b7.',
  );
  await modes.locator('label', { hasText: 'D Mixolydian' }).click();
  await expect(modes.getByTestId('mode')).toContainText(
    'D Mixolydian: D E F# G A B C. Degrees: 1 2 3 4 5 6 b7. The same notes as G major, with D as the root note.',
  );
});

test('find the degree asks the b7 in G Mixolydian', async ({ page }) => {
  await page.goto('./mixolydian/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  await expect(drill).toContainText('Tap a place where you find the 1 in G Mixolydian.');
  // F on the 1st string, fret 3, is the b7 in G Mixolydian.
  await spot(drill, 'String 1, fret 3').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'No. String 1, fret 3 is F, the b7. Try again.',
  );
});
