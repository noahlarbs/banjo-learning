import { expect, show, test } from './test';

const PAGES = [
  { path: 'beat-and-counting', title: 'The beat and counting', tabs: 3 },
  { path: 'rolls-in-time', title: 'Rolls in time', tabs: 4 },
];

test('the home page lists module 2 with its pages', async ({ page }) => {
  await page.goto('./');
  const second = page.locator('ol.modules > li[value="2"]');
  await expect(second).toContainText('Rhythm');
  await expect(second.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 2: Rhythm');
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Tap the beat' })).toBeVisible();
    await show(page, 'Read');
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('tap the beat counts in, judges each tap, and sums up', async ({ page }) => {
  await page.goto('./beat-and-counting/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Tap the beat' });
  await drill.getByRole('combobox').selectOption('120');
  await drill.locator('label', { hasText: '3/4' }).click();
  await expect(drill.locator('.beats li')).toHaveCount(3);

  await drill.getByRole('button', { name: 'Start' }).click();
  await expect(drill.getByTestId('answer')).toHaveText('Listen. Count along.');
  await expect(drill).toHaveAttribute('data-state', 'tapping', { timeout: 10_000 });

  await drill.getByRole('button', { name: 'Tap' }).focus();
  await page.keyboard.press('Space');
  await expect(drill.getByTestId('answer')).toHaveText(/On the beat|Early|Late/);

  await expect(drill).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect(drill.getByTestId('answer')).toHaveText(/of 1 taps? on the beat\./);
});
