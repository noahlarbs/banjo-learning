import { expect, show, test } from './test';

const PAGES = [
  { path: 'the-vamp', title: 'The vamp', tabs: 2 },
  { path: 'f-and-d-shapes', title: 'F shape and D shape', tabs: 2 },
  { path: 'vamping-through-changes', title: 'Vamping through chord changes', tabs: 2 },
  { path: 'waltz-vamp', title: 'Vamping in 3/4', tabs: 2 },
];

test('the home page lists playing with others by module, not by page', async ({ page }) => {
  await page.goto('./');
  const group = page.locator('.cards > li', {
    has: page.getByRole('heading', { name: 'Playing with others' }),
  });
  const vamping = group.getByRole('link', { name: '15. Vamping', exact: true });
  await expect(vamping).toHaveAttribute('href', /the-vamp\/$/);
  const vampingRow = group.locator('.module-list li', {
    has: page.getByRole('link', { name: '15. Vamping', exact: true }),
  });
  await expect(vampingRow).toContainText('4 pages');
  await expect(group.getByRole('link', { name: 'The vamp', exact: true })).toHaveCount(0);
  // Modules with no pages yet are listed, but not linked. Ear training is the last one planned.
  const making = page.locator('.cards > li', {
    has: page.getByRole('heading', { name: 'Making music' }),
  });
  await expect(making.locator('.coming', { hasText: '25. Ear training' })).toBeVisible();
});

test('the module list opens only the module you are in', async ({ page }) => {
  await page.goto('./the-vamp/');
  const menu = page.locator('.directory label');
  if (await menu.isVisible()) await menu.click();
  const list = page.getByRole('navigation', { name: 'Modules' });
  await expect(list.getByRole('link', { name: 'Waltz vamp' })).toHaveCount(0);
  await expect(list.getByRole('link', { name: 'Vamping in 3/4' })).toBeVisible();
  await expect(list.getByRole('link', { name: 'Backup licks for G' })).toHaveCount(0);
  await expect(list.getByRole('link', { name: '16. Rolling backup' })).toBeVisible();
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 15: Vamping');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Chop on the off-beat' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the chop drill plays, judges a tap, and sums up in 3/4', async ({ page }) => {
  await page.goto('./waltz-vamp/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Chop on the off-beat' });
  await expect(drill).toContainText('in the gaps: on 2 and 3');
  await expect(drill.locator('.beats li.chop')).toHaveCount(2);
  await drill.getByRole('combobox').selectOption('120');

  await drill.getByRole('button', { name: 'Start' }).click();
  await expect(drill).toHaveAttribute('data-state', 'tapping', { timeout: 10_000 });
  await drill.getByRole('button', { name: 'Tap' }).focus();
  await page.keyboard.press('Space');
  await expect(drill.getByTestId('answer')).toHaveText(/On the beat|Early|Late/);
  await expect(drill).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect(drill.getByTestId('answer')).toHaveText(/of 1 tap on the beat\./);
});

test('the changes page slides the vamp to another key, with no capo', async ({ page }) => {
  await page.goto('./vamping-through-changes/?key=G');
  await page.locator('label', { hasText: /^A$/ }).click();
  await show(page, 'Tabs');
  await expect(page.getByRole('region', { name: '1 4 5 near fret 5' })).toContainText(
    'Moved up 2 frets.',
  );
});
