import { getCollection, type CollectionEntry } from 'astro:content';
import { localePath, type Locale } from '../i18n/config';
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
  return (
    getUi(locale).faculty.categories.find(item => item.key === category)?.label ?? category
  );
}
