import type { Locator } from '@playwright/test';
import { choose, expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'finding-a-tune-by-ear', title: 'Finding a tune by ear', tabs: 2 },
  { path: 'chord-notes-and-passing-notes', title: 'Chord notes and passing notes', tabs: 2 },
  { path: 'shape-of-a-melody', title: 'The shape of a melody', tabs: 2 },
  { path: 'melody-and-rhythm', title: 'Melody and rhythm', tabs: 2 },
];

test('the home page links module 21 under making music', async ({ page }) => {
  await page.goto('./');
  const group = page.locator('.cards > li', {
    has: page.getByRole('heading', { name: 'Making music' }),
  });
  await expect(group.getByRole('link', { name: '21. Melody', exact: true })).toBeVisible();
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 21: Melody');
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);
    for (const name of ['You need', 'The idea', 'Next']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    await expect(page.locator('main')).not.toContainText(/\bhome\b/i);
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    await show(page, 'Neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: 'Melody hunter' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('chord notes show red and passing notes blue', async ({ page }) => {
  await page.goto('./chord-notes-and-passing-notes/');
  await choose(page, '"Oh! Susanna", chord notes and passing notes');
  const tab = page.getByRole('region', { name: '"Oh! Susanna", chord notes and passing notes' });
  await expect(tab).toHaveAttribute('data-rendered', 'yes');
  await expect(tab).toContainText('Chords, one for each bar: G, G, G, G, D.');
  // 15 melody notes. A, E, A, A over G are passing notes. The last A is in the D chord.
  await expect(tab).toHaveAttribute('data-melody-shown', '15');
  await expect(tab).toHaveAttribute('data-passing-shown', '4');
});

test('the melody hunter finds a phrase note by note, with hints', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./finding-a-tune-by-ear/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Melody hunter' });
  await expect(drill.getByTestId('phrase')).toHaveText('Twinkle, Twinkle, Little Star');
  await expect(drill.getByTestId('progress')).toHaveText('Note 2 of 14. The last note was G.');

  // A wrong note gets a hint about which way to go.
  await spot(drill, 'String 3, fret 2').click();
  await expect(drill.getByTestId('answer')).toHaveText(
    'Not that one: String 3, fret 2 is A. The next note is lower than that.',
  );

  // G G D D E E D, C C B B A A G.
  const path = [
    'String 3, open',
    'String 1, open',
    'String 1, open',
    'String 1, fret 2',
    'String 1, fret 2',
    'String 1, open',
    'String 2, fret 1',
    'String 2, fret 1',
    'String 2, open',
    'String 2, open',
    'String 3, fret 2',
    'String 3, fret 2',
  ];
  for (const name of path) await spot(drill, name).click();
  await spot(drill, 'String 3, open').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText(
    'You found the whole phrase. Here it is again.',
  );
  await expect(drill.getByTestId('tab')).toContainText('In tab: 0 on string 3, 0 on string 3');
  expect(errors).toEqual([]);
});
