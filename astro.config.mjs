import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { alphaTab } from '@coderline/alphatab-vite';
import { defineConfig } from 'astro/config';

// GitHub Pages serves the site from /banjo-learning/, not from /.
export default defineConfig({
  site: 'https://noahlarbs.github.io',
  base: '/banjo-learning',
  trailingSlash: 'always',
  integrations: [preact(), mdx()],
  // Sets up alphaTab's sound threads, and copies its font and sound file into public/.
  vite: { plugins: [alphaTab()] },
});
