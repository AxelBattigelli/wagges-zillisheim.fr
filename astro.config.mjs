import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://wagges-zillisheim.fr',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
