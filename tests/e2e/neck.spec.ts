import { expect, test } from './test';

test('picking a key changes the neck and the link', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./neck/');
  const mark = (string: number, fret: number) =>
    page.locator(`[data-string="${string}"][data-fret="${fret}"]`);

  await expect(page.getByRole('heading', { level: 2 })).toHaveText('G major pentatonic');
  await expect(mark(1, 0)).toHaveText(/D$/);

  // The radio buttons are drawn as their labels, so click those.
  await page.locator('label', { hasText: /^D$/ }).click();
  await expect(page).toHaveURL(/key=D/);
  await expect(page.getByTestId('tones')).toContainText('D E F# A B');
  await expect(mark(1, 4)).toHaveText(/F#$/);

  await page.locator('label', { hasText: 'Degrees' }).click();
  await expect(mark(1, 4)).toHaveText(/3$/);

  await page.getByLabel('Show').selectOption('5');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('A chord, the 5 chord in D');
  expect(errors).toEqual([]);
});

test('a link sets the key, and the site remembers it', async ({ page }) => {
  await page.goto('./neck/?key=Bb');
  await expect(page.getByRole('radio', { name: 'Bb' })).toBeChecked();
  await page.locator('label', { hasText: /^E$/ }).click();
  await page.goto('./neck/');
  await expect(page.getByRole('radio', { name: 'E', exact: true })).toBeChecked();
});
