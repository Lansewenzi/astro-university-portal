import { type CollectionEntry, getCollection } from 'astro:content';
import { getAlternateLocale, type Locale, localePath } from '../i18n/config';
import { getUi } from '../i18n/ui';

export type FacultyEntry = CollectionEntry<'faculty'>;
export type FacultyCategory = FacultyEntry['data']['category'];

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
  return getUi(locale).faculty.categories.find(item => item.key === category)?.label ?? category;
}

export async function getFacultyDetailPaths(locale: Locale) {
  const otherLocale = getAlternateLocale(locale);
  const entries = await getFacultyByLocale(locale);
  return Promise.all(
    entries.map(async entry => {
      const slug = getFacultySlug(entry.id);
      const otherFaculty = entries.filter(item => item.id !== entry.id);
      const hasAlternate = await hasFacultyTranslation(otherLocale, slug);
      return {
        params: { slug },
        props: { entry, otherFaculty, hasAlternate },
      };
    })
  );
}
