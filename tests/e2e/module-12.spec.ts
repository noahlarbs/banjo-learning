import { choose, expect, show, test } from './test';

const PAGES = [
  { path: 'melody-inside-the-roll', title: 'Melody inside the roll', tabs: 2 },
  { path: 'scruggs-g-licks', title: 'The classic G licks', tabs: 3 },
  { path: 'scruggs-c-d-and-fills', title: 'C and D licks, and fill-ins', tabs: 3 },
  { path: 'scruggs-up-the-neck', title: 'Scruggs style up the neck', tabs: 2 },
  { path: 'scruggs-full-break', title: 'A full break, step by step', tabs: 3 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 12: Scruggs style');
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
    await expect(page.getByRole('region', { name: 'Find the melody note' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the Earl Scruggs page is reading only, with links out', async ({ page }) => {
  await page.goto('./earl-scruggs/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Earl Scruggs');
  await expect(page.locator('section.tab')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Earl Scruggs (Wikipedia)' })).toBeVisible();
  for (const part of ['Neck', 'Tabs', 'Drill']) {
    await expect(page.locator('.views button', { hasText: part })).toBeHidden();
  }
});

test('a melody tab shows its melody in red, and plays the melody alone', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./melody-inside-the-roll/');
  await choose(page, 'The same melody, inside rolls');
  const tab = page.getByRole('region', { name: 'The same melody, inside rolls' });
  await expect(tab).toHaveAttribute('data-rendered', 'yes');

  // 15 melody notes are marked, and shown in red.
  await expect(tab).toHaveAttribute('data-melody-shown', '15');
  await tab.getByLabel('Show the melody').uncheck();
  await expect(tab).toHaveAttribute('data-melody-shown', '0');
  await tab.getByLabel('Show the melody').check();

  // Melody only plays the tune of "Oh! Susanna": G A B D E D B G A B A G A.
  await tab.getByRole('combobox', { name: 'Play' }).selectOption('melody');
  await expect(tab).toHaveAttribute('data-layer', 'melody');
  await tab.getByRole('button', { name: 'Play' }).click();
  await expect(tab).toHaveAttribute('data-notes', /^55 57 59 62 64 62 59 55 57 59 57 55 57$/, {
    timeout: 15_000,
  });
  expect(errors).toEqual([]);
});

test('a plain tab has no melody controls', async ({ page }) => {
  await page.goto('./melody-inside-the-roll/');
  const plain = page.getByRole('region', { name: 'The melody alone' });
  await expect(plain.getByLabel('Show the melody')).toHaveCount(0);
});

test('find the melody note checks the picked notes', async ({ page }) => {
  await page.goto('./melody-inside-the-roll/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the melody note' });
  await expect(drill.getByTestId('bar')).toHaveText('The same melody, inside rolls, bar 2');
  const notes = drill.getByRole('list', { name: 'Notes in this bar' }).getByRole('button');
  await expect(notes).toHaveCount(8);

  // In this bar, the melody is on every other note: 1, 3, 5, 7.
  for (const i of [0, 2, 4, 6]) await notes.nth(i).click();
  await expect(notes.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await drill.getByRole('button', { name: 'Check' }).click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. You found every melody note.');
  await drill.getByRole('button', { name: 'Next bar' }).click();

  // A wrong answer shows where the melody really is.
  await notes.nth(1).click();
  await drill.getByRole('button', { name: 'Check' }).click();
  await expect(drill.getByTestId('answer')).toContainText('The melody is in notes 1, 3, 5, 7');
  await expect(drill).toContainText('1 right in 2 tries');
});
