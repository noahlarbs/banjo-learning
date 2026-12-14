import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'one-note-per-string', title: 'One note per string', tabs: 1 },
  { path: 'one-scale-three-ways', title: 'One scale, three ways', tabs: 3 },
  { path: 'melodic-g-scale', title: 'The G scale, melodic', tabs: 1 },
  { path: 'melodic-c-and-d', title: 'C and D scales, melodic', tabs: 2 },
  { path: 'melodic-phrases', title: 'Fiddle-style phrases', tabs: 2 },
  { path: 'melodic-tune', title: 'A tune, melodic style', tabs: 1 },
];

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 13: Melodic style');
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
    await expect(page.getByRole('region', { name: 'Melodic fingering' })).toBeVisible();
    expect(errors).toEqual([]);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
  });
}

test('the first melodic page mentions Bill Keith and Béla Fleck', async ({ page }) => {
  await page.goto('./one-note-per-string/');
  await expect(page.getByText('Bill Keith', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Béla Fleck (Wikipedia)' })).toBeVisible();
});

test('one scale, three ways draws each path and plays it', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./one-scale-three-ways/');
  await show(page, 'Neck');
  const ways = page.getByRole('region', { name: 'One scale, three ways' });
  const strip = (name: string) => ways.getByRole('list', { name: `${name}: the notes in order` });

  await expect(strip('Melodic').locator('span')).toHaveText([
    '0/3',
    '7/4',
    '0/2',
    '5/3',
    '0/1',
    '5/2',
    '4/1',
    '0/5',
  ]);
  await expect(ways.locator('.neck .mark')).toHaveCount(8);

  await ways.locator('label', { hasText: 'Single-string' }).click();
  await expect(ways.getByTestId('way')).toContainText('closed box');
  await expect(strip('Single-string').locator('strong')).toHaveText([
    'T',
    'I',
    'T',
    'I',
    'T',
    'I',
    'T',
    'I',
  ]);
  await ways.getByLabel('Let it ring').uncheck();
  await ways.getByRole('button', { name: 'Play it' }).click();
  expect(errors).toEqual([]);
});

test('melodic fingering wants a new string each time', async ({ page }) => {
  await page.goto('./melodic-g-scale/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Melodic fingering' });
  await expect(drill.getByTestId('ask')).toHaveText('A');

  // A on the same string as the open G is the right note, but breaks the rule.
  await spot(drill, 'String 3, fret 2').click();
  await expect(drill.getByTestId('answer')).toContainText('same string as the last note');
  await spot(drill, 'String 4, fret 7').click();
  await expect(drill.getByTestId('answer')).toHaveText('Yes. String 4, fret 7 is A.');
  await expect(drill.getByTestId('ask')).toHaveText('B');

  for (const name of [
    'String 2, open',
    'String 3, fret 5',
    'String 1, open',
    'String 2, fret 5',
    'String 1, fret 4',
  ]) {
    await spot(drill, name).focus();
    await page.keyboard.press('Enter');
  }
  await spot(drill, 'String 5, open').click();
  await expect(drill.getByTestId('answer')).toContainText('Done.');
  await expect(drill.locator('.neck .mark')).toHaveCount(8);
});
