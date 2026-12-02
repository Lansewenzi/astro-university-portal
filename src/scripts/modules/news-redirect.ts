import { getBasePrefix } from './base';
import { onReady } from './ready';

export function initLegacyNewsQueryRedirect(): void {
  const basePrefix = getBasePrefix();
  let pathname = window.location.pathname;
  if (basePrefix) {
    if (pathname !== basePrefix && !pathname.startsWith(`${basePrefix}/`)) return;
    pathname = pathname.slice(basePrefix.length) || '/';
  }

  const pathMatch = pathname.match(/^(\/en)?\/news\/?$/);
  if (!pathMatch) return;

  const category = new URLSearchParams(window.location.search).get('category')?.toLowerCase();
  if (!category || !['research', 'campus', 'notice', 'media'].includes(category)) return;

  const prefix = pathMatch[1] ?? '';
  window.location.replace(`${basePrefix}${prefix}/news/category/${category}/`);
}

onReady(initLegacyNewsQueryRedirect);
