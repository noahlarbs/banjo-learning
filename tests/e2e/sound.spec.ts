import { expect, test } from '@playwright/test';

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

  // Fret 7 is A4 (69) on both strings, fret 9 is B4 (71), and the open 5th string is G4 (67).
  await expect(fifth).toHaveAttribute('data-notes', '69 71 69 67');
  expect(soundRequests).toBe(0);

  await fifth.getByRole('button', { name: 'Play' }).click();
  await expect(fifth).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  await expect.poll(async () => Number(await fifth.getAttribute('data-time'))).toBeGreaterThan(500);

  await fifth.getByRole('button', { name: 'Stop' }).click();
  await expect(fifth).toHaveAttribute('data-state', 'ready');
  expect(problems).toEqual([]);
});
