import type { Locator } from '@playwright/test';
import { expect, ready, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

test('find the degree works by tap and by keyboard', async ({ page }) => {
  await page.goto('./drills/?key=G');
  await ready(page);
  const drill = page.getByRole('region', { name: 'Find the degree' });
  await expect(drill.getByTestId('ask')).toHaveText('1');

  await spot(drill, 'String 1, open').click();
  await expect(drill.getByTestId('answer')).toContainText('No. String 1, open is D, the 5.');

  await spot(drill, 'String 3, open').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 3, open is G, the 1.');
  await expect(drill).toContainText('1 right in 2 tries');

  await drill.getByRole('button', { name: 'Next' }).click();
  await expect(drill.getByTestId('ask')).not.toHaveText('1');
});

test('find the degree on the drills page asks for 4 and 7', async ({ page }) => {
  await page.goto('./drills/?key=G');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  const seen = new Set<string>();
  for (let i = 0; i < 100 && !(seen.has('4') && seen.has('7')); i++) {
    await drill.getByRole('button', { name: 'Skip' }).click();
    seen.add((await drill.getByTestId('ask').textContent()) ?? '');
  }
  expect(seen).toContain('4');
  expect(seen).toContain('7');

  // The 7 in G is F#: string 1, fret 4.
  await page.goto('./drills/?key=G');
  for (let i = 0; i < 100; i++) {
    if ((await drill.getByTestId('ask').textContent()) === '7') break;
    await drill.getByRole('button', { name: 'Skip' }).click();
  }
  await spot(drill, 'String 1, fret 4').click();
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 1, fret 4 is F#, the 7.');
});

test('find the degree on the major pentatonic page skips 4 and 7', async ({ page }) => {
  await page.goto('./major-pentatonic/?key=G');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  for (let i = 0; i < 40; i++) {
    await drill.getByRole('button', { name: 'Skip' }).click();
    await expect(drill.getByTestId('ask')).toHaveText(/^[12356]$/);
  }
});

test('hear the chord accepts the right answer', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./drills/?key=D');
  const drill = page.getByRole('region', { name: 'Hear the chord' });
  await drill.getByRole('button', { name: 'Start' }).click();

  for (const name of ['1 (D)', '4 (G)', '5 (A)']) {
    await drill.getByRole('button', { name }).click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
  }
  await expect(drill.getByTestId('answer')).toContainText('Yes');
  expect(errors).toEqual([]);
});
