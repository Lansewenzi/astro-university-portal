import { type CollectionEntry, getCollection } from 'astro:content';
import type { PaginateFunction } from 'astro';
import { getAlternateLocale, type Locale, localePath } from '../i18n/config';
import { getUi } from '../i18n/ui';

export type NewsEntry = CollectionEntry<'news'>;
export type NewsCategory = NewsEntry['data']['category'];
export type NewsFilter = 'all' | NewsCategory;

export const NEWS_PAGE_SIZE = 10;
export const HOME_NEWS_LIMIT = 6;
export const NEWS_CATEGORIES: readonly NewsCategory[] = ['research', 'campus', 'notice', 'media'];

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
  return entries.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function getNewsByCategory(
  locale: Locale,
  category: NewsFilter
): Promise<NewsEntry[]> {
  const entries = await getNewsByLocale(locale);
  if (category === 'all') return entries;
  return entries.filter(entry => entry.data.category === category);
}

export function getNewsTotalPages(totalItems: number, pageSize = NEWS_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

export function getNewsListUrl(locale: Locale, category: NewsFilter = 'all', page = 1): string {
  const listBase = localePath(locale, 'news');
  const normalizedBase = listBase.endsWith('/') ? listBase : `${listBase}/`;
  if (category === 'all') {
    return page <= 1 ? normalizedBase : `${normalizedBase}page/${page}/`;
  }
  return page <= 1
    ? `${normalizedBase}category/${category}/`
    : `${normalizedBase}category/${category}/page/${page}/`;
}

export async function getFeaturedNews(
  locale: Locale,
  limit = HOME_NEWS_LIMIT
): Promise<NewsEntry[]> {
  const all = await getNewsByLocale(locale);
  const featured = all.filter(entry => entry.data.featured);
  if (featured.length >= limit) {
    return featured.slice(0, limit);
  }
  const rest = all.filter(entry => !entry.data.featured);
  return [...featured, ...rest].slice(0, limit);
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
  return getUi(locale).news.categories.find(item => item.key === category)?.label ?? category;
}

export async function getNewsIndexProps(locale: Locale) {
  const allEntries = await getNewsByLocale(locale);
  const totalPages = getNewsTotalPages(allEntries.length, NEWS_PAGE_SIZE);
  return {
    entries: allEntries.slice(0, NEWS_PAGE_SIZE),
    totalPages,
  };
}

export async function getNewsPaginatedPaths(locale: Locale, paginate: PaginateFunction) {
  const otherLocale = getAlternateLocale(locale);
  const [entries, otherEntries] = await Promise.all([
    getNewsByLocale(locale),
    getNewsByLocale(otherLocale),
  ]);
  const otherTotalPages = getNewsTotalPages(otherEntries.length, NEWS_PAGE_SIZE);

  return paginate(entries, {
    pageSize: NEWS_PAGE_SIZE,
    props: { otherTotalPages },
  }).filter(route => route.props.page.currentPage > 1);
}

export async function getNewsCategoryIndexPaths(locale: Locale) {
  return Promise.all(
    NEWS_CATEGORIES.map(async category => {
      const entries = await getNewsByCategory(locale, category);
      return {
        params: { category },
        props: {
          category,
          entries: entries.slice(0, NEWS_PAGE_SIZE),
          totalPages: getNewsTotalPages(entries.length, NEWS_PAGE_SIZE),
          hasAlternate: true,
        },
      };
    })
  );
}

export async function getNewsCategoryPaginatedPaths(locale: Locale, paginate: PaginateFunction) {
  const otherLocale = getAlternateLocale(locale);
  const groups = await Promise.all(
    NEWS_CATEGORIES.map(async category => {
      const [entries, otherEntries] = await Promise.all([
        getNewsByCategory(locale, category),
        getNewsByCategory(otherLocale, category),
      ]);
      const otherTotalPages = getNewsTotalPages(otherEntries.length, NEWS_PAGE_SIZE);

      return paginate(entries, {
        params: { category },
        pageSize: NEWS_PAGE_SIZE,
        props: { category, otherTotalPages },
      }).filter(route => route.props.page.currentPage > 1);
    })
  );

  return groups.flat();
}

export async function getNewsDetailPaths(locale: Locale) {
  const otherLocale = getAlternateLocale(locale);
  const entries = await getNewsByLocale(locale);
  return Promise.all(
    entries.map(async (entry, index) => {
      const slug = getNewsSlug(entry.id);
      const prevEntry = index > 0 ? entries[index - 1] : undefined;
      const nextEntry = index < entries.length - 1 ? entries[index + 1] : undefined;
      const recentEntries = entries.filter(item => item.id !== entry.id).slice(0, 4);
      const hasAlternate = await hasNewsTranslation(otherLocale, slug);
      return {
        params: { slug },
        props: { entry, prevEntry, nextEntry, recentEntries, hasAlternate },
      };
    })
  );
}
