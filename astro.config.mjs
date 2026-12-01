// @ts-check
import { defineConfig } from 'astro/config';

// The site is served from https://mahim-sama.github.io/mdmahfuzurrahman.github.io/
// If you move it to a user site (https://<user>.github.io/), set `base` to '/'.
export default defineConfig({
  site: 'https://mahim-sama.github.io',
  base: '/mdmahfuzurrahman.github.io',
  trailingSlash: 'ignore',
});
