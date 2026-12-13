import { expect, show, test } from './test';

const PAGES = [
  { path: 'rolling-backup-g', title: 'Rolling backup in G', tabs: 4, drill: 'Hear the chord' },
  { path: 'backup-licks-g', title: 'Backup licks for G', tabs: 4, drill: 'Follow the changes' },
  { path: 'backup-licks-c', title: 'Backup licks for C', tabs: 3, drill: 'Follow the changes' },
  { path: 'backup-licks-d', title: 'Backup licks for D', tabs: 3, drill: 'Follow the changes' },
  { path: 'backup-f-and-e-minor', title: 'F and E minor', tabs: 4, drill: 'Follow the changes' },
  { path: 'quick-changes', title: 'Quick changes', tabs: 2, drill: 'Follow the changes' },
  {
    path: 'rolling-backup-waltz',
    title: 'Rolling backup in 3/4',
    tabs: 2,
    drill: 'Follow the changes',
  },
];

test('module 16 pages are in order, from the module list', async ({ page }) => {
  await page.goto('./rolling-backup-g/');
  const menu = page.locator('.directory label');
  if (await menu.isVisible()) await menu.click();
  const list = page.getByRole('navigation', { name: 'Modules' });
  for (const { title } of PAGES) {
    await expect(list.getByRole('link', { name: title, exact: true })).toBeAttached();
  }
});

for (const { path, title, tabs, drill } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 16: Rolling backup');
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

test('the rolling backup page says A and B work with a capo', async ({ page }) => {
  await page.goto('./rolling-backup-g/');
  await expect(page.getByText('Songs in A or B:')).toBeVisible();
  await expect(page.getByText('G, C, D, F, and E minor')).toBeVisible();
});

test('only the first backup page has a key picker, and the rest stay in G', async ({ page }) => {
  await page.goto('./rolling-backup-g/');
  await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(1);
  // Pick A here, then check the next page ignores it.
  await page.locator('label', { hasText: /^A$/ }).click();
  await page.goto('./backup-licks-c/');
  await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
  await show(page, 'Neck');
  await expect(page.getByRole('heading', { name: 'C chord, the 4 chord in G' })).toBeVisible();
  await show(page, 'Tabs');
  await expect(page.locator('section.tab').first()).not.toContainText('capo');
});

test('follow the changes plays a chart and scores each bar', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('./backup-licks-c/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Follow the changes' });
  await drill.getByRole('combobox').selectOption('120');
  await expect(drill.getByRole('group', { name: 'Chords' }).getByRole('button')).toHaveText([
    'G',
    'C',
  ]);

  await drill.getByRole('button', { name: 'Start' }).click();
  await expect(drill).toHaveAttribute('data-state', 'playing', { timeout: 10_000 });
  await expect(drill.getByTestId('answer')).toHaveText(/Bar 1 of 8/);
  // The chart always starts on the home chord.
  await drill.getByRole('group', { name: 'Chords' }).getByRole('button', { name: 'G' }).click();
  await expect(drill.locator('.chart li.now')).toHaveText('G');

  await expect(drill).toHaveAttribute('data-state', 'done', { timeout: 30_000 });
  await expect(drill.getByTestId('answer')).toHaveText(/^[1-8] of 8 bars right\.$/);
  await expect(drill.locator('.chart li').first()).toHaveClass(/right/);
});
