import type { Locale } from './config';
import { en } from './en';
import type { UiMessages } from './types';
import { zh } from './zh';

export type { UiMessages } from './types';

export const ui: Record<Locale, UiMessages> = {
  zh,
  en,
};

export function getUi(locale: Locale): UiMessages {
  return ui[locale];
}
