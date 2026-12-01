// @ts-check
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve('dist');
const stylesDir = path.resolve('src', 'styles');

const RASTER_IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const TEXT_ASSET_EXT = /\.(html|css|js|mjs|xml|json|txt|svg)$/i;

const REQUIRED_DIST_FILES = [
  'index.html',
  'en/index.html',
  '404.html',
  'en/404/index.html',
  'robots.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
];

const BANNED_THIRD_PARTY_ORIGINS = [
  'images.unsplash.com',
  'fonts.googleapis.com',
  'cdnjs.cloudflare.com',
];

/**
 * Recursively collects full file paths under `dirPath`.
 * @param {string} dirPath
 * @returns {Promise<string[]>}
 */
async function walkFiles(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  /** @type {string[]} */
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Throws an assertion error if `condition` is falsy.
 * @param {unknown} condition
 * @param {string} message
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

/**
 * Checks if a normalized dist route path is a 404 error page.
 * @param {string} relPath
 * @returns {boolean}
 */
function is404Route(relPath) {
  return relPath === '/404.html' || relPath === '/en/404/index.html';
}

async function main() {
  const distStat = await stat(distDir).catch(() => null);
  assert(distStat?.isDirectory(), `Missing build directory: ${distDir}`);

  // 1. Required root/platform files
  for (const relFile of REQUIRED_DIST_FILES) {
    const fullPath = path.join(distDir, relFile);
    const fileStat = await stat(fullPath).catch(() => null);
    assert(fileStat?.isFile(), `Missing required build artifact: dist/${relFile}`);
  }

  const allDistFiles = await walkFiles(distDir);
  const htmlFiles = allDistFiles.filter(file => file.endsWith('.html'));
  assert(htmlFiles.length > 0, 'No built HTML files found in dist/.');

  /** @type {Set<string>} */
  const validPaths = new Set();
  /** @type {Map<string, Set<string>>} */
  const idsByPath = new Map();
  /** @type {Array<{ relPath: string; html: string }>} */
  const parsedHtml = [];

  for (const fullPath of htmlFiles) {
    const relPath = `/${path.relative(distDir, fullPath).replace(/\\/g, '/')}`;
    const html = await readFile(fullPath, 'utf8');
    parsedHtml.push({ relPath, html });

    /** @type {Set<string>} */
    const ids = new Set();
    for (const match of html.matchAll(/\bid="([^"]+)"/g)) {
      ids.add(match[1]);
    }

    validPaths.add(relPath);
    idsByPath.set(relPath, ids);

    if (relPath.endsWith('/index.html')) {
      const dirPath = relPath.slice(0, -'index.html'.length);
      validPaths.add(dirPath);
      idsByPath.set(dirPath, ids);
    }
  }

  // 2. HTML structural, SEO, accessibility, preload, and internal link checks
  let fourOhFourCount = 0;
  let preloadedCount = 0;

  for (const { relPath, html } of parsedHtml) {
    const h1Count = Array.from(html.matchAll(/<h1\b/g)).length;
    assert(h1Count === 1, `${relPath} has ${h1Count} <h1> elements (expected strictly 1).`);

    assert(html.includes('id="main-content"'), `${relPath} is missing id="main-content".`);
    assert(html.includes('class="skip-link"'), `${relPath} is missing .skip-link.`);
    assert(html.includes('aria-controls="nav-menu"'), `${relPath} is missing aria-controls="nav-menu".`);

    for (const imgMatch of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = imgMatch[0];
      assert(/\balt=/.test(tag), `${relPath} has <img> without alt attribute: ${tag}`);
      assert(
        /\bwidth=/.test(tag) && /\bheight=/.test(tag),
        `${relPath} has <img> without width/height attributes: ${tag}`
      );
    }

    const preloadTags = Array.from(html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)).map(
      match => match[0]
    );
    const imagePreloads = preloadTags.filter(tag => /\bas="image"/.test(tag));

    if (is404Route(relPath)) {
      fourOhFourCount += 1;
      assert(
        imagePreloads.length === 0,
        `${relPath} should not emit image preload links (found ${imagePreloads.length}).`
      );
    } else {
      assert(
        imagePreloads.length === 1,
        `${relPath} has ${imagePreloads.length} image preload links (expected 1).`
      );
      const preloadTag = imagePreloads[0];
      assert(/\bfetchpriority="high"/.test(preloadTag), `${relPath} preload is missing fetchpriority="high".`);
      const hrefMatch = preloadTag.match(/\bhref="([^"]+)"/);
      if (!hrefMatch) {
        throw new Error(`${relPath} preload is missing href attribute.`);
      }

      const bgMatch = html.match(/background-image:\s*url\('([^']+)'\)/);
      if (!bgMatch) {
        throw new Error(`${relPath} is missing hero/banner CSS background-image url().`);
      }

      assert(
        hrefMatch[1] === bgMatch[1],
        `${relPath} preload href (${hrefMatch[1]}) does not match background-image (${bgMatch[1]}).`
      );
      preloadedCount += 1;
    }

    // Internal link & #anchor checks
    const baseDir = relPath.endsWith('/index.html')
      ? relPath.slice(0, -'index.html'.length)
      : '/';

    for (const linkMatch of html.matchAll(/\bhref="([^"]+)"/g)) {
      const rawHref = linkMatch[1];
      if (
        rawHref.startsWith('http://') ||
        rawHref.startsWith('https://') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        continue;
      }

      const [pathWithoutQueryAndHash, hashFragment] = rawHref.split('#', 2);
      const cleanPath = pathWithoutQueryAndHash.split('?')[0];

      if (
        cleanPath.startsWith('/_astro/') ||
        cleanPath === '/favicon.ico' ||
        cleanPath === '/favicon.svg' ||
        cleanPath === '/apple-touch-icon.png'
      ) {
        continue;
      }

      if (cleanPath.startsWith('/')) {
        assert(validPaths.has(cleanPath), `${relPath} has broken internal link: ${rawHref}`);
      }

      if (hashFragment) {
        const targetKey =
          cleanPath === ''
            ? relPath
            : cleanPath.startsWith('/')
              ? cleanPath
              : `${baseDir}${cleanPath}`;
        const targetIds = idsByPath.get(targetKey);
        assert(
          targetIds && targetIds.has(hashFragment),
          `${relPath} has broken anchor target: ${rawHref}`
        );
      }
    }
  }

  // 3. Sitemap integrity
  const sitemapXml = await readFile(path.join(distDir, 'sitemap-0.xml'), 'utf8');
  assert(!sitemapXml.includes('/404'), 'dist/sitemap-0.xml must exclude /404 routes.');
  const sitemapLocCount = Array.from(sitemapXml.matchAll(/<loc>/g)).length;
  const expectedSitemapCount = parsedHtml.length - fourOhFourCount;
  assert(
    sitemapLocCount === expectedSitemapCount,
    `dist/sitemap-0.xml has ${sitemapLocCount} <loc> entries (expected ${expectedSitemapCount}).`
  );

  // 4. Banned external origins & unreferenced raster assets
  const textAssetFiles = allDistFiles.filter(file => TEXT_ASSET_EXT.test(file));
  const combinedTextChunks = await Promise.all(
    textAssetFiles.map(async filePath => {
      const text = await readFile(filePath, 'utf8');
      for (const banned of BANNED_THIRD_PARTY_ORIGINS) {
        assert(
          !text.includes(banned),
          `dist/${path.relative(distDir, filePath).replace(/\\/g, '/')} references banned third-party host: ${banned}`
        );
      }
      return text;
    })
  );
  const combinedText = combinedTextChunks.join('\n');

  const astroDir = path.join(distDir, '_astro');
  const astroFiles = await readdir(astroDir, { withFileTypes: true });
  const rawJpgFiles = astroFiles.filter(
    entry => entry.isFile() && /\.jpg$/i.test(entry.name)
  );
  assert(
    rawJpgFiles.length === 0,
    `Found unpruned raw .jpg files in dist/_astro/: ${rawJpgFiles.map(f => f.name).join(', ')}`
  );

  const rasterAssets = astroFiles
    .filter(entry => entry.isFile() && RASTER_IMAGE_EXT.test(entry.name))
    .map(entry => entry.name);
  for (const fileName of rasterAssets) {
    assert(
      combinedText.includes(fileName) || combinedText.includes(encodeURIComponent(fileName)),
      `Found unreferenced raster image in dist/_astro/: ${fileName}`
    );
  }

  // 5. Modular CSS breakpoint discipline under src/styles/
  const cssFiles = (await walkFiles(stylesDir)).filter(file => file.endsWith('.css'));
  assert(cssFiles.length > 0, 'No modular CSS files found under src/styles/.');

  for (const cssFile of cssFiles) {
    const css = await readFile(cssFile, 'utf8');
    const relCss = path.relative(stylesDir, cssFile).replace(/\\/g, '/');
    const m768 = Array.from(css.matchAll(/@media\s*\(max-width:\s*768px\)/g)).length;
    const m1024 = Array.from(css.matchAll(/@media\s*\(max-width:\s*1024px\)/g)).length;
    assert(
      m768 <= 1 && m1024 <= 1,
      `src/styles/${relCss} has duplicate media breakpoints (768px=${m768}, 1024px=${m1024}).`
    );
  }

  console.log(
    `[verify:dist] PASS — ${parsedHtml.length} HTML pages, ${sitemapLocCount} sitemap URLs, ${preloadedCount} hero/banner preloads, ${cssFiles.length} modular CSS files, 0 broken links/anchors, 0 unused images.`
  );
}

main().catch(err => {
  console.error(`[verify:dist] FAIL — ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
