import { expect, show, test } from './test';

const PAGES = [
  { path: 'aim-for-chord-notes', tabs: 2 },
  { path: 'pentatonics-over-chords', tabs: 1 },
  { path: 'blues-notes', tabs: 2 },
  { path: 'the-six', tabs: 1 },
  { path: 'changing-a-lick', tabs: 1 },
];

for (const { path, tabs } of PAGES) {
  test(`${path} renders its tabs and the practice room`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);
    await expect(page.getByTestId('module')).toHaveText('Module 23: Improvising');
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Practice room' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('the practice room lights the notes for the view you pick', async ({ page }) => {
  await page.goto('./aim-for-chord-notes/');
  await show(page, 'Drill');
  const room = page.getByRole('region', { name: 'Practice room' });
  const mark = (string: number, fret: number) =>
    room.locator(`.mark[data-string="${string}"][data-fret="${fret}"]`);
  const view = room.getByRole('combobox', { name: 'Light up' });

  // Over G: B is a chord note, A is not.
  await expect(mark(2, 0)).toHaveCount(1);
  await expect(mark(3, 2)).toHaveCount(0);
  await view.selectOption('pentatonic');
  await expect(mark(3, 2)).toHaveCount(1);
  // Bb, the b3 of G, is only in the blues notes.
  await expect(mark(3, 3)).toHaveCount(0);
  await view.selectOption('blues');
  await expect(mark(3, 3)).toHaveCount(1);
  expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
});

test('target mode scores a bar when every tap is a chord note', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./aim-for-chord-notes/');
  await show(page, 'Drill');
  const room = page.getByRole('region', { name: 'Practice room' });
  await room.getByRole('combobox', { name: 'Mode' }).selectOption('target');
  await room.getByRole('combobox', { name: 'Speed' }).selectOption('110');
  await room.getByRole('button', { name: 'Start' }).click();

  await expect(room.getByTestId('answer')).toHaveText('Bar 1 of 8: G.', { timeout: 10_000 });
  await room.getByRole('button', { name: 'String 3, open' }).click();
  await expect(room).toHaveAttribute('data-state', 'done', { timeout: 30_000 });
  await expect(room.locator('.chart li').first()).toHaveClass(/right/);
  await expect(room.getByTestId('answer')).toHaveText('1 of 8 bars hit only chord notes.');
  expect(errors).toEqual([]);
});
