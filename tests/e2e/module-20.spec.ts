import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'how-a-jam-works', title: 'How a jam works', drill: 'Follow the changes' },
  { path: 'finding-the-key', title: 'Finding the key', drill: 'Find the key' },
  { path: 'hearing-the-changes', title: 'Hearing the changes', drill: 'Hear the change' },
  { path: 'reading-guitar-chords', title: 'Reading guitar chords', drill: 'Name the chord number' },
];

for (const { path, title, drill } of PAGES) {
  test(`${title} has every part`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 20: Jam skills');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    // No tabs here, so no Tabs view and no PDF.
    await expect(page.locator('.views button', { hasText: 'Tabs' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'Print these tabs (PDF)' })).toHaveCount(0);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: drill })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('the capo helper knows A, B, and E', async ({ page }) => {
  await page.goto('./finding-the-key/');
  await show(page, 'Neck');
  const helper = page.getByRole('region', { name: 'Capo helper' });
  const options = helper.getByTestId('capo-options').getByRole('listitem');
  await expect(options.first()).toHaveText(
    'Play G shapes, capo on fret 2, 5th string at fret 7. Easiest.',
  );
  await helper.getByRole('combobox').selectOption('B');
  await expect(options).toHaveText([
    'Play G shapes, capo on fret 4, 5th string at fret 9. Easiest.',
  ]);
  await helper.getByRole('combobox').selectOption('E');
  await expect(options.first()).toContainText(
    'Play D shapes, capo on fret 2, 5th string at fret 9.',
  );
});

test('the capo helper has its own page, linked from home', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Capo helper' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Capo helper');
  await expect(page.getByRole('region', { name: 'Capo helper' })).toBeVisible();
});

test('find the key: hunt on the neck until home', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./finding-the-key/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the key' });
  await drill.getByRole('button', { name: 'Start' }).click();
  await expect(drill.getByRole('button', { name: 'Hear it again' })).toBeVisible();

  // The 4th string, open to fret 11, has all 12 notes, so one of them is home.
  for (let fret = 0; fret < 12; fret++) {
    await spot(drill, fret ? `String 4, fret ${fret}` : 'String 4, open').click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
  }
  await expect(drill.getByTestId('answer')).toContainText('The song is in');
  expect(errors).toEqual([]);
});
