import type { Page } from '@playwright/test';
import { expect, test } from './test';

const spot = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('find the degree works by tap and by keyboard', async ({ page }) => {
  await page.goto('./drills/?key=G');
  const drill = page.getByRole('region', { name: 'Find the degree' });
  await expect(drill.getByTestId('ask')).toHaveText('1');

  await spot(page, 'String 1, open').click();
  await expect(drill.getByTestId('answer')).toContainText('No. String 1, open is D, the 5.');

  await spot(page, 'String 3, open').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 3, open is G, the 1.');
  await expect(drill).toContainText('1 right in 2 tries');

  await drill.getByRole('button', { name: 'Next' }).click();
  await expect(drill.getByTestId('ask')).not.toHaveText('1');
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
