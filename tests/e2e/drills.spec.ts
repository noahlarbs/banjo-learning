import type { Locator } from '@playwright/test';
import { expect, ready, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

test('the drills menu shows one drill at a time, and every drill loads', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./drills/');
  await ready(page);
  await expect(page.getByRole('navigation', { name: 'Drills' }).getByRole('link')).toHaveCount(27);
  // On a phone the menu folds shut after each pick, so find the links even when hidden.
  const links = page.locator('.drill-menu a');

  // With no choice yet, the first drill shows.
  await expect(page.locator('.drill-slot:not([hidden])')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Find the note' })).toBeVisible();

  for (let i = 0; i < 27; i++) {
    const link = links.nth(i);
    if (!(await link.isVisible())) await page.locator('.drill-menu summary').click();
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
    const shown = page.locator('.drill-slot:not([hidden])');
    await expect(shown).toHaveCount(1);
    await expect(shown.locator('section.drill')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('find the degree works by tap and by keyboard', async ({ page }) => {
  await page.goto('./drills/?key=G#find-the-degree');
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
  await page.goto('./drills/?key=G#find-the-degree');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  const seen = new Set<string>();
  for (let i = 0; i < 100 && !(seen.has('4') && seen.has('7')); i++) {
    await drill.getByRole('button', { name: 'Skip' }).click();
    seen.add((await drill.getByTestId('ask').textContent()) ?? '');
  }
  expect(seen).toContain('4');
  expect(seen).toContain('7');

  // The 7 in G is F#: string 1, fret 4.
  await page.goto('./drills/?key=G#find-the-degree');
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
  await page.goto('./drills/?key=D#hear-the-chord');
  const drill = page.getByRole('region', { name: 'Hear the chord' });
  await drill.getByRole('button', { name: 'Start' }).click();

  for (const name of ['1 (D)', '4 (G)', '5 (A)']) {
    await drill.getByRole('button', { name }).click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
  }
  await expect(drill.getByTestId('answer')).toContainText('Yes');
  expect(errors).toEqual([]);
});

test('name the note shows a dot, and only its name is right', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./open-g-tuning/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Name the note' });
  const names = drill.getByRole('group', { name: 'Note names' }).getByRole('button');
  await expect(names).toHaveCount(12);

  // The 3rd string is G. Two frets up is A.
  await expect(drill.getByTestId('ask')).toHaveText('String 3, fret 2');
  await drill.locator('.mark[data-string="3"][data-fret="2"]').waitFor();
  await spot(drill, 'G').click();
  await expect(drill.getByTestId('answer')).toHaveText('No, not G. Try again.');
  await spot(drill, 'A').click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. String 3, fret 2 is A.');

  // A new dot, from fret 1 to 12, has exactly one right name.
  await drill.getByRole('button', { name: 'Next note' }).click();
  await expect(drill.getByTestId('ask')).not.toHaveText('String 3, fret 2');
  const fret = Number((await drill.locator('.mark').getAttribute('data-fret'))!);
  expect(fret).toBeGreaterThanOrEqual(1);
  expect(fret).toBeLessThanOrEqual(12);
  let right = 0;
  for (let i = 0; i < 12; i++) {
    await names.nth(i).click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) {
      right += 1;
      break;
    }
  }
  expect(right).toBe(1);
  expect(errors).toEqual([]);
});
