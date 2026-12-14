import { expect, show, test } from './test';

const PAGES = [
  { path: 'where-fills-go', title: 'Where fills go', tabs: 2 },
  { path: 'fills-g-to-c', title: 'Fills from G to C', tabs: 2 },
  { path: 'fills-g-to-d', title: 'Fills from G to D and back', tabs: 2 },
  { path: 'end-of-line-fills', title: 'Fills at the end of a line', tabs: 2 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 18: Fills and transitions');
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
    await expect(page.getByRole('region', { name: 'Hear the change' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('hear the change plays two chords and checks the answer', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./fills-g-to-c/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Hear the change' });
  const choices = drill.getByRole('group', { name: 'Changes' });
  await expect(choices.getByRole('button')).toHaveText(['G to C', 'C to G', 'G to D']);
  await expect(choices.getByRole('button').first()).toBeDisabled();

  await drill.getByRole('button', { name: 'Start' }).click();
  for (const name of ['G to C', 'C to G', 'G to D']) {
    await choices.getByRole('button', { name }).click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
  }
  await expect(drill.getByTestId('answer')).toContainText('Yes');
  await expect(drill.getByRole('button', { name: 'Hear it again' })).toBeVisible();
  expect(errors).toEqual([]);
});
