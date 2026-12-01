// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.boyatech.edu.cn',
  output: 'static',
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
