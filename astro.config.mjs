import { defineConfig } from 'astro/config';

// GitHub Pages serves the site from /banjo-learning/, not from /.
export default defineConfig({
  site: 'https://noahlarbs.github.io',
  base: '/banjo-learning',
  trailingSlash: 'always',
});
