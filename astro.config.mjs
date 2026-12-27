import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

const pages = new Set(['/', '/projects/', '/en/', '/en/projects/']);

export default defineConfig({
  site: 'https://yangyus8.top',
  integrations: [
    tailwind(),
    sitemap({
      filter: url => pages.has(new URL(url).pathname.replace(/\/?$/, '/')),
      i18n: { defaultLocale: 'zh', locales: { zh: 'zh-CN', en: 'en' } },
    }),
  ],
});
