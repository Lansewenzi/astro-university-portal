import type { APIRoute } from 'astro';
import { createManifestResponse } from '../../lib/manifest';

export const GET: APIRoute = () => createManifestResponse('en');
