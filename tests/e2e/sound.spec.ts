import { expect, test } from './test';

test('tabs draw, play, and use the right 5th string pitch', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));

  let soundRequests = 0;
  page.on('request', (r) => r.url().includes('/soundfont/') && soundRequests++);

  await page.goto('./sound-test/');
  const fifth = page.getByRole('region', { name: '5th string check' });
  await expect(fifth.locator('svg').first()).toBeVisible();
  expect(soundRequests).toBe(0);

  await fifth.getByRole('button', { name: 'Play' }).click();
  await expect(fifth).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  await expect.poll(async () => Number(await fifth.getAttribute('data-time'))).toBeGreaterThan(500);
  // Fret 7 is A4 (69) on both strings, fret 9 is B4 (71), and the open 5th string is G4 (67).
  await expect(fifth).toHaveAttribute('data-notes', '69 71 69 67');

  // Starting another tab stops this one.
  const roll = page.getByRole('region', { name: 'Forward and reverse roll' });
  await roll.getByLabel('Loop').check();
  await roll.getByRole('button', { name: 'Play' }).click();
  await expect(roll).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  await expect(fifth).toHaveAttribute('data-state', 'ready');

  await roll.getByRole('button', { name: 'Stop' }).click();
  await expect(roll).toHaveAttribute('data-state', 'ready');

  // The first tab can play again after losing its sound.
  await fifth.getByRole('button', { name: 'Play' }).click();
  await expect(fifth).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  expect(problems).toEqual([]);
});

test('picking a key puts a capo on a capo tab', async ({ page }) => {
  await page.goto('./sound-test/');
  const roll = page.getByRole('region', { name: 'Forward and reverse roll' });
  await page.locator('label', { hasText: /^A$/ }).click();
  await expect(roll).toContainText('Put your capo on fret 2');
  // This tab does not follow the picker.
  const fifth = page.getByRole('region', { name: '5th string check' });
  await expect(fifth).not.toContainText('stays in');

  await roll.getByRole('button', { name: 'Play' }).click();
  // Open strings 3, 2, 1, and 5 with a capo on fret 2 are A3, C#4, E4, and A4.
  await expect(roll).toHaveAttribute('data-notes', /^57 61 64 69 64 61 57 64 /, {
    timeout: 15_000,
  });
});
