import type { APIRoute } from 'astro';
import { withBase } from '../i18n/config';

export const GET: APIRoute = () => {
  const manifest = {
    name: '格物科技学院 | Gewu Institute of Technology',
    short_name: '格物科技学院',
    description:
      '格物科技学院官方网站：致力于培养兼具科学精神与人文素养的创新型工程技术人才。',
    start_url: withBase(''),
    scope: withBase(''),
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#002A5C',
    lang: 'zh-CN',
    icons: [
      {
        src: withBase('apple-touch-icon.png'),
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: withBase('favicon.svg'),
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };

  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  });
};
