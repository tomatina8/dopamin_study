import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dopamin-study.tomatocraft8.workers.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/teacher'),
    }),
  ],
  build: {
    format: 'directory',
  },
});
