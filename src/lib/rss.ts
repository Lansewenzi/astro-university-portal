import rss from '@astrojs/rss';
import { getHtmlLang, localePath, withBase, type Locale } from '../i18n/config';
import { getUi } from '../i18n/ui';
import {
  getCategoryLabel,
  getNewsByLocale,
  getNewsSlug,
  getNewsUrl,
} from './news';

/**
 * Builds a localized RSS 2.0 response for the campus news collection.
 */
export async function createNewsRssResponse(locale: Locale, site: URL | undefined) {
  const [entries, t] = await Promise.all([
    getNewsByLocale(locale),
    Promise.resolve(getUi(locale)),
  ]);
  const effectiveSite = site ?? new URL('https://www.gewutech.edu.cn/');
  const channelSite = new URL(localePath(locale, ''), effectiveSite);
  const feedPath = withBase(locale === 'en' ? 'en/rss.xml' : 'rss.xml');
  const selfUrl = new URL(feedPath, effectiveSite).toString();

  return rss({
    title: t.brand.rssTitle,
    description: t.news.description,
    site: channelSite,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    items: entries.map(entry => ({
      title: entry.data.title,
      pubDate: entry.data.publishedAt,
      description: entry.data.excerpt,
      link: getNewsUrl(locale, getNewsSlug(entry.id)),
      categories: [getCategoryLabel(entry.data.category, locale)],
    })),
    customData: `<language>${getHtmlLang(locale)}</language><atom:link href="${selfUrl}" rel="self" type="application/rss+xml" />`,
  });
}
