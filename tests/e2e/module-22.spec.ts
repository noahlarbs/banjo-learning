import { expect, show, test } from './test';

const PAGES = [
  { path: 'solo-skeleton', tabs: 2, drill: null },
  { path: 'choosing-rolls', tabs: 1, drill: 'Find the melody note' },
  { path: 'plugging-in-licks', tabs: 1, drill: 'Find the melody note' },
  { path: 'your-own-break', tabs: 1, drill: 'Melody hunter' },
  { path: 'second-break', tabs: 1, drill: 'Find the melody note' },
];

for (const { path, tabs, drill } of PAGES) {
  test(`${path} renders its tabs and drill`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);
    await expect(page.getByTestId('module')).toHaveText('Module 22: Building solos');
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    if (drill) {
      await show(page, 'Drill');
      await expect(page.getByRole('region', { name: drill })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
