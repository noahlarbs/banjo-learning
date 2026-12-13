import type { Locator } from '@playwright/test';
import { expect, show, test } from './test';

const spot = (drill: Locator, name: string) => drill.getByRole('button', { name, exact: true });

const PAGES = [
  { path: 'notes-and-half-steps', title: 'Notes and half steps', tabs: 2 },
  { path: 'note-names', title: 'Note names', tabs: 1 },
  { path: 'open-g-tuning', title: 'Open G tuning', tabs: 2 },
  { path: 'reading-tab', title: 'Reading tab', tabs: 2 },
];

test('the home page lists module 1 first, in order', async ({ page }) => {
  await page.goto('./');
  const first = page.locator('ol.modules > li').first();
  await expect(first).toHaveAttribute('value', '1');
  await expect(first).toContainText('Notes and neck');
  await expect(first.getByRole('link')).toHaveText(PAGES.map((p) => p.title));
});

for (const { path, title, tabs } of PAGES) {
  test(`${title} has every part`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByTestId('module')).toHaveText('Module 1: Notes and neck');
    const heading = (name: string) =>
      expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    for (const name of ['You need', 'The idea', 'Next']) await heading(name);
    await show(page, 'Neck');
    await heading('On the neck');
    await expect(page.getByRole('group', { name: 'Banjo neck' }).first()).toBeVisible();
    await show(page, 'Tabs');
    await heading('Tabs');
    await show(page, 'Drill');
    await heading('Drill');
    await expect(page.locator('section.tab[data-rendered]')).toHaveCount(tabs);
    await expect(page.getByRole('region', { name: 'Find the note' })).toBeVisible();
    // These pages do not change with the key.
    await expect(page.getByRole('group', { name: 'Key' })).toHaveCount(0);

    const href = await page
      .getByRole('link', { name: 'Print these tabs (PDF)' })
      .getAttribute('href');
    expect((await request.get(href!)).status()).toBe(200);
    expect(errors).toEqual([]);
  });
}

test('find the note works by tap and by keyboard', async ({ page }) => {
  await page.goto('./reading-tab/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the note' });
  await expect(drill.getByTestId('ask')).toHaveText('D');

  await spot(drill, 'String 3, open').click();
  await expect(drill.getByTestId('answer')).toHaveText('No. String 3, open is G. Try again.');

  await spot(drill, 'String 1, open').focus();
  await page.keyboard.press('Enter');
  await expect(drill.getByTestId('answer')).toHaveText(
    'Yes. String 1, open is D. In tab, that is a 0 on the top line.',
  );
  await expect(drill).toContainText('1 right in 2 tries');

  await drill.getByRole('button', { name: 'Next' }).click();
  await expect(drill.getByTestId('ask')).not.toHaveText('D');
});

test('find the note knows the 5th string and both names', async ({ page }) => {
  await page.goto('./open-g-tuning/');
  await show(page, 'Drill');
  const drill = page.getByRole('region', { name: 'Find the note' });
  await expect(drill.getByTestId('ask')).toHaveText('A');
  await spot(drill, 'String 5, fret 7').click();
  await expect(drill.getByTestId('answer')).toContainText('Yes. String 5, fret 7 is A.');

  await page.goto('./notes-and-half-steps/');
  await show(page, 'Drill');
  const fourth = page.getByRole('region', { name: 'Find the note' });
  await spot(fourth, 'String 4, fret 4').click();
  await expect(fourth.getByTestId('answer')).toHaveText(
    'No. String 4, fret 4 is F# or Gb. Try again.',
  );
  // Only the 4th string can be tapped here.
  await expect(spot(fourth, 'String 1, open')).toHaveCount(0);
});

test('the note neck shows letters only, or sharps', async ({ page }) => {
  await page.goto('./note-names/');
  await show(page, 'Neck');
  const neck = page.getByRole('group', { name: 'Banjo neck' }).first();
  await expect(neck.locator('.mark')).not.toHaveCount(0);
  await expect(neck.locator('.mark', { hasText: '#' })).toHaveCount(0);
  await page.locator('label', { hasText: 'With sharps' }).click();
  await expect(neck.locator('.mark', { hasText: '#' })).not.toHaveCount(0);
});
