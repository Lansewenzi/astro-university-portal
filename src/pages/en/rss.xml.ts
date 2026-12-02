import type { APIRoute } from 'astro';
import { createNewsRssResponse } from '../../lib/rss';

export const GET: APIRoute = ({ site }) => createNewsRssResponse('en', site);
