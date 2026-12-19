import { expect, show, test } from './test';

const PAGES = [
  {
    path: 'keys-and-signatures',
    title: 'Keys and their sharps',
    tabs: 2,
    drill: 'Name the sharps',
  },
  { path: 'chords-in-a-key', title: 'Chords in a key', tabs: 2, drill: 'Name the chord number' },
  {
    path: 'two-five-one-and-blues',
    title: '2 5 1 and the 12-bar blues',
    tabs: 2,
    drill: 'Name the chord number',
  },
];

for (const { path, title, tabs, drill } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/?key=G`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 7: Keys and chords');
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

test('name the chord number checks the answer', async ({ page }) => {
  await page.goto('./chords-in-a-key/?key=G');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Name the chord number' });
  await expect(drill.getByTestId('key')).toHaveText('G');
  await expect(drill.getByTestId('ask')).toHaveText('C');

  const numbers = drill.getByRole('group', { name: 'Chord numbers' });
  await numbers.getByRole('button', { name: '5', exact: true }).click();
  await expect(drill.getByTestId('answer')).toHaveText('No. In G, the 5 chord is D. Try again.');
  await numbers.getByRole('button', { name: '4', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText('Yes. In G, C is the 4 chord.');
  await expect(drill).toContainText('1 right in 2 tries');
});

test('name the sharps asks for the sharps, then for the key', async ({ page }) => {
  await page.goto('./keys-and-signatures/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Name the sharps' });
  await expect(drill.getByTestId('ask')).toHaveText('D major');

  const signs = drill.getByRole('group', { name: 'Sharps and flats' });
  const check = drill.getByRole('button', { name: 'Check' });
  await signs.getByText('F#', { exact: true }).click();
  await signs.getByText('G#', { exact: true }).click();
  await check.click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'No. G# is not in it. 1 more is missing. Try again.',
  );
  await signs.getByText('G#', { exact: true }).click();
  await signs.getByText('C#', { exact: true }).click();
  await check.click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. D major has F# and C#.');
  await expect(drill).toContainText('1 right in 2 tries');

  // The next question turns it around: name the key.
  await drill.getByRole('button', { name: 'Next' }).click();
  const keys = drill.getByRole('group', { name: 'Keys' });
  await expect(keys).toBeVisible();
  const ask = (await drill.getByTestId('ask').textContent())!;
  const key = {
    'no sharps or flats': 'C',
    'F#': 'G',
    'F#, C# and G#': 'A',
    'F#, C#, G# and D#': 'E',
    Bb: 'F',
    'Bb and Eb': 'Bb',
  }[ask]!;
  await keys.getByRole('button', { name: key, exact: true }).click();
  await expect(drill.getByTestId('answer')).toContainText(`Yes. ${key} major has`);
});

test('the neck shows minor chords in the key', async ({ page }) => {
  await page.goto('./chords-in-a-key/?key=D');
  await show(page, 'Neck');
  await expect(page.getByRole('heading', { name: 'Bm chord, the 6 chord in D' })).toBeVisible();
  await expect(page.getByTestId('tones')).toContainText('Notes: B D F#. Degrees: 1 b3 5.');
});
