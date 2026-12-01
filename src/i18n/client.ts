import type { Locale } from './config';

export interface ClientStrings {
  submitting: string;
}

export const clientStrings: Record<Locale, ClientStrings> = {
  zh: {
    submitting: '正在处理...',
  },
  en: {
    submitting: 'Submitting...',
  },
};

export function getClientLocale(): Locale {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh';
}
