// @ts-check
import { readdir, readFile, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const RASTER_IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const TEXT_ASSET_EXT = /\.(html|css|js|mjs|xml|json|txt|svg)$/i;

/**
 * Recursively collects full file paths matching `TEXT_ASSET_EXT` within `dirPath`.
 * @param {string} dirPath
 * @returns {Promise<string[]>}
 */
async function collectTextAssetFiles(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  /** @type {string[]} */
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectTextAssetFiles(fullPath)));
    } else if (entry.isFile() && TEXT_ASSET_EXT.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Removes unreferenced raw raster images (such as Content Collection source `.jpg` copies)
 * from `dist/_astro/` after static build completes.
 * @returns {import('astro').AstroIntegration}
 */
function pruneUnusedBuildImages() {
  return {
    name: 'prune-unused-build-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const assetsDir = path.join(outDir, '_astro');

        try {
          const assetsStat = await stat(assetsDir);
          if (!assetsStat.isDirectory()) return;
        } catch {
          return;
        }

        const assetEntries = await readdir(assetsDir, { withFileTypes: true });
        const rasterImages = assetEntries
          .filter(entry => entry.isFile() && RASTER_IMAGE_EXT.test(entry.name))
          .map(entry => entry.name);

        if (rasterImages.length === 0) return;

        const textFiles = await collectTextAssetFiles(outDir);
        const textChunks = await Promise.all(
          textFiles.map(filePath => readFile(filePath, 'utf8'))
        );
        const combinedText = textChunks.join('\n');

        let removedCount = 0;
        let freedBytes = 0;

        for (const fileName of rasterImages) {
          if (
            combinedText.includes(fileName) ||
            combinedText.includes(encodeURIComponent(fileName))
          ) {
            continue;
          }

          const targetPath = path.join(assetsDir, fileName);
          const fileStat = await stat(targetPath);
          await unlink(targetPath);
          removedCount += 1;
          freedBytes += fileStat.size;
        }

        if (removedCount > 0) {
          const freedKb = (freedBytes / 1024).toFixed(1);
          logger.info(
            `Pruned ${removedCount} unreferenced raster image(s) from _astro/ (${freedKb} kB saved).`
          );
        }
      },
    },
  };
}

/**
 * Normalizes a base path to `'/'` or `'/segment'`.
 * @param {string | undefined} rawBase
 * @returns {string}
 */
function normalizeBasePath(rawBase) {
  const trimmed = (rawBase ?? '').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '/';
}

const rawSiteUrl = (process.env.SITE_URL || 'https://www.gewutech.edu.cn').trim();
const parsedSiteUrl = new URL(rawSiteUrl);
const siteOrigin = parsedSiteUrl.origin;
const rawEnvBase = (process.env.BASE_PATH ?? '').trim();
const basePath = rawEnvBase
  ? normalizeBasePath(rawEnvBase)
  : normalizeBasePath(parsedSiteUrl.pathname);

export default defineConfig({
  site: siteOrigin,
  base: basePath,
  output: 'static',
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: page => !page.endsWith('/404/') && !page.endsWith('/404.html'),
      i18n: {
        defaultLocale: 'zh',
        locales: {
          zh: 'zh-CN',
          en: 'en',
        },
      },
    }),
    pruneUnusedBuildImages(),
  ],
});
