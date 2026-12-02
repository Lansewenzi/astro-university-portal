import type { ImageOutputFormat } from 'astro';

export const BANNER_WIDTHS = [640, 1024, 1600];
export const BANNER_SIZES = '100vw';
export const PICTURE_FORMATS: ImageOutputFormat[] = ['avif'];
export const PICTURE_FALLBACK_FORMAT: ImageOutputFormat = 'webp';
