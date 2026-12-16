import { expect, show, test } from './test';

const PAGES = [
  { path: 'intervals-by-ear', drill: 'Hear the interval' },
  { path: 'chord-quality-by-ear', drill: 'Hear the chord quality' },
  { path: 'progressions-by-ear', drill: 'Follow the changes' },
  { path: 'bass-notes-by-ear', drill: 'Hear the bass note' },
];

for (const { path, drill } of PAGES) {
  test(`${path} renders its drill`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`./${path}/`);
    await expect(page.getByTestId('module')).toHaveText('Module 25: Ear training');
    await show(page, 'Drill');
    await expect(page.getByRole('region', { name: drill }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

const DRILLS = [
  { path: 'intervals-by-ear', drill: 'Hear the interval', answers: 4 },
  { path: 'chord-quality-by-ear', drill: 'Hear the chord quality', answers: 3 },
  { path: 'bass-notes-by-ear', drill: 'Hear the bass note', answers: 4 },
];

for (const { path, drill: name, answers } of DRILLS) {
  test(`${name}: a wrong guess is marked, and one answer is right`, async ({ page }) => {
    await page.goto(`./${path}/`);
    await show(page, 'Drill');
    const drill = page.getByRole('region', { name }).first();
    const buttons = drill.getByRole('group', { name: 'Answers' }).getByRole('button');
    await expect(buttons).toHaveCount(answers);
    await expect(buttons.first()).toBeDisabled();
    await drill.getByRole('button', { name: 'Start' }).click();

    let right = 0;
    for (let i = 0; i < answers; i++) {
      await buttons.nth(i).click();
      const text = (await drill.getByTestId('answer').textContent()) ?? '';
      if (text.startsWith('Yes')) {
        right += 1;
        break;
      }
      expect(text).toMatch(/^No\. You just heard .+, to compare\. Try again\.$/);
    }
    expect(right).toBe(1);
  });
}
