import { getRelativeLocaleUrl } from 'astro:i18n';

export type Locale = 'zh' | 'en';

export type PageSlug = '' | 'about' | 'research' | 'faculty' | 'admissions' | 'news' | 'apply';

export const DEFAULT_LOCALE: Locale = 'zh';
export const SUPPORTED_LOCALES: readonly Locale[] = ['zh', 'en'];

export function getBasePath(): string {
  const trimmed = (import.meta.env.BASE_URL ?? '/').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export function getBasePrefix(): string {
  const trimmed = (import.meta.env.BASE_URL ?? '/').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

export function withBase(path: string): string {
  return `${getBasePath()}${path.replace(/^\/+/, '')}`;
}

export function getSiteRootUrl(site: URL | undefined): string {
  return site ? new URL(withBase(''), site).toString() : withBase('');
}

export function getOrganizationId(site: URL | undefined): string {
  return `${getSiteRootUrl(site)}#organization`;
}

export function getHtmlLang(locale: Locale): string {
  return locale === 'en' ? 'en' : 'zh-CN';
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === 'zh' ? 'en' : 'zh';
}

export function localePath(locale: Locale, slug: PageSlug, hash?: string): string {
  const base = getRelativeLocaleUrl(locale, slug);
  if (!hash) return base;
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
  return `${base}#${cleanHash}`;
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
