import { choose, expect, show, test } from './test';

test('a topic page has the module list, a player bar, and next and back', async ({ page }) => {
  await page.goto('./major-pentatonic/?key=G');

  // Narrow screens keep the list in a menu.
  const menu = page.locator('.directory label');
  if (await menu.isVisible()) await menu.click();
  const list = page.getByRole('navigation', { name: 'Modules' });
  await expect(list.getByRole('link', { name: '4. Major scale' })).toBeVisible();
  await expect(list.getByRole('link', { name: 'Major pentatonic' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  if (await menu.isVisible()) await menu.click();

  // The player bar is at the bottom of the screen, even before you scroll to the tabs.
  const bar = page.locator('.tab.current .controls');
  await expect(bar.getByRole('button', { name: 'Play' })).toBeInViewport();

  // Changing tabs stops the one you leave.
  await show(page, 'Tabs');
  const first = page.locator('section.tab').first();
  await bar.getByRole('button', { name: 'Play' }).click();
  await expect(first).toHaveAttribute('data-state', 'playing', { timeout: 15_000 });
  await choose(page, 'A lick');
  await expect(first).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('.tab.current')).toHaveAttribute('aria-label', 'A lick');

  await expect(page.getByRole('navigation', { name: 'Pages' }).getByRole('link')).toHaveCount(2);
  expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
});
