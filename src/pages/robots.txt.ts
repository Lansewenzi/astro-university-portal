import type { APIRoute } from 'astro';
import { withBase } from '../i18n/config';

export const GET: APIRoute = ({ site }) => {
  const sitemapPath = withBase('sitemap-index.xml');
  const sitemapUrl = site ? new URL(sitemapPath, site).toString() : sitemapPath;

  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
