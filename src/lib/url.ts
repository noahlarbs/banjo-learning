/** A path under the site's base, such as /banjo-learning/. */
export const withBase = (path = ''): string =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
