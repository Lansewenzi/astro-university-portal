import { getHtmlLang, type Locale, localePath, withBase } from '../i18n/config';

const MANIFEST_COPY: Record<Locale, { name: string; shortName: string; description: string }> = {
  zh: {
    name: '格物科技学院 | Gewu Institute of Technology',
    shortName: '格物科技学院',
    description: '格物科技学院官方网站：致力于培养兼具科学精神与人文素养的创新型工程技术人才。',
  },
  en: {
    name: 'Gewu Institute of Technology | Official Portal',
    shortName: 'Gewu Tech',
    description:
      'Gewu Institute of Technology: advancing science, engineering, and humanities to cultivate innovative technological leaders.',
  },
};

export function createManifestResponse(locale: Locale): Response {
  const copy = MANIFEST_COPY[locale];
  const manifest = {
    name: copy.name,
    short_name: copy.shortName,
    description: copy.description,
    start_url: localePath(locale, ''),
    scope: withBase(''),
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#002A5C',
    lang: getHtmlLang(locale),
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
}
