import { expect, show, test } from './test';

const PAGES = [
  { path: 'slides', title: 'Slides', tabs: 2 },
  { path: 'hammer-ons-and-pull-offs', title: 'Hammer-ons and pull-offs', tabs: 3 },
  { path: 'chokes', title: 'Chokes', tabs: 2 },
  { path: 'left-hand-together', title: 'Putting the moves together', tabs: 2 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 11: Left hand');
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
    await expect(page.getByRole('region', { name: 'Hear the move' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('hear the move plays each move and checks the answer', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./left-hand-together/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Hear the move' });
  const choices = drill.getByRole('group', { name: 'Moves' });
  await expect(choices.getByRole('button')).toHaveText(['Slide', 'Hammer-on', 'Pull-off', 'Choke']);

  // Answer four times, so every kind of move gets played at least once along the way.
  for (let round = 0; round < 4; round++) {
    await drill.getByRole('button', { name: round ? 'Next move' : 'Start' }).click();
    for (const name of ['Slide', 'Hammer-on', 'Pull-off', 'Choke']) {
      await choices.getByRole('button', { name }).click();
      if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
    }
    await expect(drill.getByTestId('answer')).toContainText('Yes');
  }
  expect(errors).toEqual([]);
});
