// Saves every page in dist/print/ as a PDF in dist/pdf/. Run after `npm run build`.
import { spawn } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from '@playwright/test';

const PORT = 4330;
const site = `http://localhost:${PORT}/banjo-learning/`;

const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--ignore-lock'], {
  stdio: 'ignore',
});

let browser;
try {
  for (let tries = 0; ; tries++) {
    if ((await fetch(site).catch(() => undefined))?.ok) break;
    if (tries === 100) throw new Error('The preview server did not start. Did you build first?');
    await wait(100);
  }

  const args = process.env.BROWSER_SINGLE_PROCESS ? ['--single-process'] : [];
  browser = await chromium.launch({ args });
  // 720 pixels is the width of Letter paper inside half inch margins.
  const page = await browser.newPage({ viewport: { width: 720, height: 960 } });
  await mkdir('dist/pdf', { recursive: true });

  for (const topic of await readdir('dist/print')) {
    await page.goto(`${site}print/${topic}/`);
    await page.waitForFunction(() =>
      [...document.querySelectorAll('section[data-tab]')].every((tab) => tab.dataset.rendered),
    );
    await page.pdf({
      path: `dist/pdf/${topic}.pdf`,
      format: 'Letter',
      margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' },
      printBackground: true,
    });
    console.log(`dist/pdf/${topic}.pdf`);
  }
} finally {
  await browser?.close();
  server.kill();
}
