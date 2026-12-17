// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://0803.xin',
  output: 'static',
  build: {
    assets: '_astro',
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
