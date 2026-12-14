import { expect, show, test } from './test';

const PAGES = [
  { path: 'the-five-rolls', title: 'The five rolls', tabs: 5 },
  { path: 'roll-accents', title: 'Accents', tabs: 3 },
  { path: 'switching-rolls', title: 'Switching rolls', tabs: 2 },
  { path: 'rolls-over-chords', title: 'Rolls over chords', tabs: 2 },
];

test('the home page lists module 10 under technique and style', async ({ page }) => {
  await page.goto('./');
  const group = page.locator('.cards > li', {
    has: page.getByRole('heading', { name: 'Technique and style' }),
  });
  await expect(group.getByRole('link', { name: '10. Rolls', exact: true })).toBeVisible();
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 10: Rolls');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('region', { name: 'Roll trainer' })).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Name the roll' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the roll trainer shows fingers and strings, and lights notes as it plays', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./the-five-rolls/');
  await show(page, 'Neck');
  const trainer = page.getByRole('region', { name: 'Roll trainer' });
  const strip = trainer.getByRole('list', { name: 'Forward roll over G' });
  await expect(strip.locator('strong')).toHaveText(['T', 'I', 'M', 'T', 'I', 'M', 'T', 'M']);

  await trainer.locator('label', { hasText: 'Foggy Mountain' }).click();
  const foggy = trainer.getByRole('list', { name: 'Foggy Mountain roll over G' });
  await expect(foggy.locator('strong')).toHaveText(['I', 'M', 'T', 'M', 'T', 'I', 'M', 'T']);
  await expect(foggy.locator('li').nth(2)).toHaveAttribute('aria-label', 'Thumb, string 2');

  await trainer.getByRole('button', { name: 'Play' }).click();
  await expect(foggy.locator('li.lit')).toHaveCount(1, { timeout: 5_000 });
  await trainer.getByRole('button', { name: 'Stop' }).click();
  await expect(foggy.locator('li.lit')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the roll trainer moves the thumb off the 5th string over D', async ({ page }) => {
  await page.goto('./rolls-over-chords/');
  await show(page, 'Neck');
  const trainer = page.getByRole('region', { name: 'Roll trainer' });
  await trainer.locator('label', { hasText: /^D$/ }).click();
  const strip = trainer.getByRole('list', { name: 'Forward roll over D' });
  await expect(strip.locator('span')).toHaveText(['3', '2', '1', '4', '2', '1', '4', '1']);
});

test('name the roll checks the answer', async ({ page }) => {
  await page.goto('./roll-accents/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Name the roll' });
  const choices = drill.getByRole('group', { name: 'Rolls' });
  await expect(choices.getByRole('button')).toHaveText([
    'Forward',
    'Backward',
    'Alternating thumb',
  ]);
  await drill.getByRole('button', { name: 'Start' }).click();
  for (const name of ['Forward', 'Backward', 'Alternating thumb']) {
    await choices.getByRole('button', { name, exact: true }).click();
    if ((await drill.getByTestId('answer').textContent())?.startsWith('Yes')) break;
  }
  await expect(drill.getByTestId('answer')).toContainText('Yes');
});
