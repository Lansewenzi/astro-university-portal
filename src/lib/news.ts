import { getCollection, type CollectionEntry } from 'astro:content';
import { localePath, type Locale } from '../i18n/config';

export type NewsEntry = CollectionEntry<'news'>;
export type NewsCategory = NewsEntry['data']['category'];

const CATEGORY_LABELS: Record<Locale, Record<NewsCategory, string>> = {
  zh: {
    research: '学术科研',
    campus: '校园生活',
    notice: '通知公告',
    media: '媒体博雅',
  },
  en: {
    research: 'Research',
    campus: 'Campus Life',
    notice: 'Notices',
    media: 'Media',
  },
};

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function getNewsSlug(id: string): string {
  return id
    .replace(/\\/g, '/')
    .replace(/^(zh|en)\//, '')
    .replace(/\.md$/i, '');
}

export async function getNewsByLocale(locale: Locale): Promise<NewsEntry[]> {
  const entries = await getCollection('news', entry => entry.data.locale === locale);
  return entries.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );
}

export async function getFeaturedNews(locale: Locale, limit = 3): Promise<NewsEntry[]> {
  const all = await getNewsByLocale(locale);
  const featured = all.filter(entry => entry.data.featured);
  return (featured.length >= limit ? featured : all).slice(0, limit);
}

export function getNewsUrl(locale: Locale, slug: string): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const listBase = localePath(locale, 'news');
  const normalizedBase = listBase.endsWith('/') ? listBase : `${listBase}/`;
  return `${normalizedBase}${cleanSlug}/`;
}

export async function hasNewsTranslation(locale: Locale, slug: string): Promise<boolean> {
  const entries = await getCollection(
    'news',
    entry => entry.data.locale === locale && getNewsSlug(entry.id) === slug
  );
  return entries.length > 0;
}

export function formatNewsDate(date: Date, locale: Locale) {
  const year = date.getUTCFullYear();
  const monthIndex = date.getUTCMonth();
  const monthNum = monthIndex + 1;
  const dayNum = date.getUTCDate();
  const monthStr = String(monthNum).padStart(2, '0');
  const dayStr = String(dayNum).padStart(2, '0');
  const iso = `${year}-${monthStr}-${dayStr}`;

  if (locale === 'en') {
    const monthLabel = EN_MONTHS[monthIndex];
    return {
      iso,
      day: dayStr,
      monthLabel,
      formatted: `${monthLabel} ${dayStr}, ${year}`,
    };
  }

  return {
    iso,
    day: dayStr,
    monthLabel: `${monthNum}月`,
    formatted: `${year}年 ${monthStr}月 ${dayStr}日`,
  };
}

export function getCategoryLabel(category: NewsCategory, locale: Locale): string {
  return CATEGORY_LABELS[locale][category];
}
