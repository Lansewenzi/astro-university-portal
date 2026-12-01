import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/**
 * Generates a normalized 1600px WebP image transform so preload links and CSS backgrounds match identically.
 */
export async function getOptimizedBanner(src: ImageMetadata) {
  return getImage({
    src,
    width: 1600,
    format: 'webp',
    quality: 80,
  });
}
