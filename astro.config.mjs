import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://yangyus8.top',
  integrations: [
    tailwind(),
    sitemap({ filter: url => ['/', '/projects/', '/projects'].includes(new URL(url).pathname) }),
  ],
});
