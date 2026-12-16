import { expect, show, test } from './test';

const PAGES = [
  { path: 'harmony-lines', tabs: 2, drill: true },
  { path: 'sixths-below', tabs: 2, drill: true },
  { path: 'new-chords', tabs: 1, drill: false },
  { path: 'arranging-a-tune', tabs: 1, drill: true },
  { path: 'writing-a-tune', tabs: 1, drill: false },
];

for (const { path, tabs, drill } of PAGES) {
  test(`${path} renders its tabs and drill`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);
    await expect(page.getByTestId('module')).toHaveText('Module 24: Harmony and arranging');
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    if (drill) {
      await show(page, 'Drill');
      await expect(page.getByRole('region', { name: 'Harmony maker' })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('the harmony maker flips a third above into a sixth below', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./harmony-lines/');
  await show(page, 'Drill');
  const maker = page.getByRole('region', { name: 'Harmony maker' });
  const first = maker.getByTestId('pairs').locator('tbody tr').first();

  // Twinkle starts on G. A third above is B.
  await expect(first).toHaveText(['G', 'B', 'major 3rd'].join(''));
  await maker.getByRole('combobox', { name: 'Harmony' }).selectOption('sixth below');
  await expect(first).toHaveText(['G', 'B', 'minor 6th'].join(''));

  await maker.getByRole('combobox', { name: 'Tune' }).selectOption('grace');
  // Amazing Grace starts on D. In G, a third above D is F#.
  await expect(first).toHaveText(['D', 'F#', 'minor 6th'].join(''));
  await maker.getByRole('button', { name: 'Play both' }).click();
  await expect(maker.getByTestId('answer')).toHaveText('Playing both parts.');
  expect(errors).toEqual([]);
});
