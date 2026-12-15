import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 本番ドメインに合わせて変更してください（独自ドメイン取得時は https://example.com に変更）
  site: 'https://dopaben.pages.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // 既存の学習アプリ（public/ 配下）や管理画面を除き、Astro生成ページを自動で sitemap-index.xml に出力
      filter: (page) => !page.includes('/teacher'),
    }),
  ],
  build: {
    format: 'directory',
  },
});
