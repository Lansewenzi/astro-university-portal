import { getCollection, type CollectionEntry } from 'astro:content';
import { localePath, type Locale } from '../i18n/config';

export type FacultyEntry = CollectionEntry<'faculty'>;
export type FacultyCategory = FacultyEntry['data']['category'];

const CATEGORY_LABELS: Record<Locale, Record<FacultyCategory, string>> = {
  zh: {
    academician: '院士风采',
    distinguished: '特聘教授',
    overseas: '海外名师',
  },
  en: {
    academician: 'Academicians',
    distinguished: 'Distinguished Professors',
    overseas: 'Global Scholars',
  },
};

export function getFacultySlug(id: string): string {
  return id
    .replace(/\\/g, '/')
    .replace(/^(zh|en)\//, '')
    .replace(/\.md$/i, '');
}

export async function getFacultyByLocale(locale: Locale): Promise<FacultyEntry[]> {
  const entries = await getCollection('faculty', entry => entry.data.locale === locale);
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export function getFacultyUrl(locale: Locale, slug: string): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const listBase = localePath(locale, 'faculty');
  const normalizedBase = listBase.endsWith('/') ? listBase : `${listBase}/`;
  return `${normalizedBase}${cleanSlug}/`;
}

export async function hasFacultyTranslation(locale: Locale, slug: string): Promise<boolean> {
  const entries = await getCollection(
    'faculty',
    entry => entry.data.locale === locale && getFacultySlug(entry.id) === slug
  );
  return entries.length > 0;
}

export function getFacultyCategoryLabel(category: FacultyCategory, locale: Locale): string {
  return CATEGORY_LABELS[locale][category];
}
