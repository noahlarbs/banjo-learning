import { expect, show, test } from './test';

const PAGES = [
  { path: 'kickoffs', title: 'Kickoffs', tabs: 2, drill: 'Start on the pickup' },
  { path: 'turnarounds', title: 'Turnarounds', tabs: 2, drill: 'Follow the changes' },
  { path: 'tags-and-endings', title: 'Tags and endings', tabs: 3, drill: 'Hear the change' },
];

for (const { path, title, tabs, drill } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 19: Starts and endings');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: drill })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('start on the pickup takes a tap during the count-in', async ({ page }) => {
  await page.goto('./kickoffs/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Start on the pickup' });
  await expect(drill).toContainText('on the "and" right after 4');
  await drill.getByRole('combobox').selectOption('120');

  await drill.getByRole('button', { name: 'Start' }).click();
  await expect(drill).toHaveAttribute('data-state', 'count-in');
  // The first pickup is in the count-in bar. A tap there already counts.
  await drill.getByRole('button', { name: 'Tap' }).click();
  await expect(drill.getByTestId('answer')).toHaveText(/On the beat|Early|Late/);
  await expect(drill).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect(drill.getByTestId('answer')).toHaveText(/of 1 tap on the beat\./);
});
