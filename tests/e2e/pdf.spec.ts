import { expect, test } from './test';

test('each tab page links to a PDF that exists', async ({ page, request }) => {
  await page.goto('./sound-test/');
  const href = await page
    .getByRole('link', { name: 'Print these tabs (PDF)' })
    .getAttribute('href');
  const pdf = await request.get(href!);
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
});
