// @ts-check
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { resolveSiteConfig } from './site-config.mjs';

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
  'rss.xml',
  'en/rss.xml',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'pagefind/pagefind.js',
  'pagefind/pagefind-entry.json',
  'site.webmanifest',
  'en/site.webmanifest',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
];

const BANNED_THIRD_PARTY_ORIGINS = [
  'images.unsplash.com',
  'fonts.googleapis.com',
  'cdnjs.cloudflare.com',
];

const { siteOrigin, basePrefix } = resolveSiteConfig();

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
      const id = match[1];
      assert(!ids.has(id), `${relPath} has duplicate id="${id}".`);
      ids.add(id);
    }

    validPaths.add(relPath);
    idsByPath.set(relPath, ids);

    if (relPath.endsWith('/index.html')) {
      const dirPath = relPath.slice(0, -'index.html'.length);
      validPaths.add(dirPath);
      idsByPath.set(dirPath, ids);
    }
  }

  // 2. HTML structural, SEO, accessibility, responsive banner, and internal link checks
  let fourOhFourCount = 0;
  let bannerPictureCount = 0;

  for (const { relPath, html } of parsedHtml) {
    const h1Count = Array.from(html.matchAll(/<h1\b/g)).length;
    assert(h1Count === 1, `${relPath} has ${h1Count} <h1> elements (expected strictly 1).`);

    assert(html.includes('id="main-content"'), `${relPath} is missing id="main-content".`);
    assert(html.includes('class="skip-link"'), `${relPath} is missing .skip-link.`);
    assert(
      html.includes('aria-controls="nav-menu"'),
      `${relPath} is missing aria-controls="nav-menu".`
    );

    const headingLevels = Array.from(html.matchAll(/<h([1-6])\b/gi)).map(match => Number(match[1]));
    for (let i = 1; i < headingLevels.length; i += 1) {
      assert(
        headingLevels[i] - headingLevels[i - 1] <= 1,
        `${relPath} has heading level skip: <h${headingLevels[i - 1]}> -> <h${headingLevels[i]}>.`
      );
    }

    const jsonLdBlocks = Array.from(
      html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
    );
    const parsedSchemas = jsonLdBlocks.map(match => {
      try {
        return JSON.parse(match[1]);
      } catch (err) {
        throw new Error(
          `${relPath} has invalid JSON-LD: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    });

    if (!is404Route(relPath)) {
      const expectedManifestHref = relPath.startsWith('/en/')
        ? `${basePrefix}/en/site.webmanifest`
        : `${basePrefix}/site.webmanifest`;
      assert(
        html.includes('<meta name="theme-color"'),
        `${relPath} is missing <meta name="theme-color">.`
      );
      assert(
        html.includes(`href="${expectedManifestHref}"`),
        `${relPath} is missing manifest link ${expectedManifestHref}.`
      );

      assert(parsedSchemas.length === 1, `${relPath} expected 1 JSON-LD @graph script.`);
      const rawGraph = parsedSchemas[0]?.['@graph'];
      assert(Array.isArray(rawGraph), `${relPath} JSON-LD must use @graph array.`);
      /** @type {Array<Record<string, unknown>>} */
      const graph = rawGraph;
      const orgNode = graph.find(node => node?.['@type'] === 'CollegeOrUniversity');
      if (!orgNode) {
        throw new Error(`${relPath} JSON-LD @graph is missing CollegeOrUniversity node.`);
      }
      assert(
        graph.some(node => node?.['@type'] === 'WebSite'),
        `${relPath} JSON-LD @graph is missing WebSite node.`
      );
      const articleNode = graph.find(node => node?.['@type'] === 'NewsArticle');
      if (articleNode) {
        const publisher = /** @type {Record<string, unknown> | undefined} */ (
          articleNode.publisher
        );
        assert(
          publisher?.['@id'] === orgNode['@id'],
          `${relPath} NewsArticle publisher must reference organization @id (${String(orgNode['@id'])}).`
        );
      }
      if (relPath !== '/index.html' && relPath !== '/en/index.html') {
        const breadcrumb = graph.find(node => node?.['@type'] === 'BreadcrumbList');
        assert(
          breadcrumb &&
            Array.isArray(breadcrumb.itemListElement) &&
            breadcrumb.itemListElement.length > 0,
          `${relPath} JSON-LD @graph is missing populated BreadcrumbList node.`
        );
      }
    }

    for (const imgMatch of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = imgMatch[0];
      assert(/\balt\b/.test(tag), `${relPath} has <img> without alt attribute: ${tag}`);
      assert(
        /\bwidth=/.test(tag) && /\bheight=/.test(tag),
        `${relPath} has <img> without width/height attributes: ${tag}`
      );
    }

    const preloadTags = Array.from(html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)).map(
      match => match[0]
    );
    const imagePreloads = preloadTags.filter(tag => /\bas="image"/.test(tag));
    assert(
      imagePreloads.length === 0,
      `${relPath} should not emit manual image preload links (found ${imagePreloads.length}).`
    );

    const bannerPictures = Array.from(
      html.matchAll(
        /<picture\b[^>]*\bclass="[^"]*\bbanner-bg-picture\b[^"]*"[^>]*>[\s\S]*?<\/picture>/gi
      )
    ).map(match => match[0]);

    if (is404Route(relPath)) {
      fourOhFourCount += 1;
      assert(
        bannerPictures.length === 0,
        `${relPath} should not emit banner background pictures (found ${bannerPictures.length}).`
      );
    } else {
      assert(
        bannerPictures.length === 1,
        `${relPath} has ${bannerPictures.length} responsive banner <picture> elements (expected 1).`
      );
      const bannerPicture = bannerPictures[0];
      assert(
        bannerPicture.includes('type="image/avif"'),
        `${relPath} banner <picture> is missing AVIF <source>.`
      );
      assert(
        bannerPicture.includes('fetchpriority="high"') && bannerPicture.includes('srcset="'),
        `${relPath} banner <picture> must include fetchpriority="high" and srcset.`
      );
      bannerPictureCount += 1;
    }

    // Internal link & #anchor checks
    const baseDir = relPath.endsWith('/index.html') ? relPath.slice(0, -'index.html'.length) : '/';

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

      let distPath = cleanPath;
      if (cleanPath.startsWith('/')) {
        if (basePrefix) {
          assert(
            cleanPath === basePrefix || cleanPath.startsWith(`${basePrefix}/`),
            `${relPath} has root-relative link missing base prefix (${basePrefix}): ${rawHref}`
          );
          distPath = cleanPath.slice(basePrefix.length) || '/';
        }

        if (
          distPath.startsWith('/_astro/') ||
          distPath === '/favicon.ico' ||
          distPath === '/favicon.svg' ||
          distPath === '/apple-touch-icon.png' ||
          distPath === '/site.webmanifest' ||
          distPath === '/en/site.webmanifest' ||
          distPath === '/rss.xml' ||
          distPath === '/en/rss.xml'
        ) {
          continue;
        }

        assert(validPaths.has(distPath), `${relPath} has broken internal link: ${rawHref}`);
      }

      if (hashFragment) {
        const targetKey =
          cleanPath === ''
            ? relPath
            : cleanPath.startsWith('/')
              ? distPath
              : `${baseDir}${cleanPath}`;
        const targetIds = idsByPath.get(targetKey);
        assert(targetIds?.has(hashFragment), `${relPath} has broken anchor target: ${rawHref}`);
      }
    }
  }

  // 3. Robots, RSS, Pagefind & Sitemap integrity
  const robotsTxt = await readFile(path.join(distDir, 'robots.txt'), 'utf8');
  const expectedSitemapLine = `Sitemap: ${siteOrigin}${basePrefix}/sitemap-index.xml`;
  assert(
    robotsTxt.includes(expectedSitemapLine),
    `dist/robots.txt is missing expected Sitemap directive: ${expectedSitemapLine}`
  );

  for (const rssFile of ['rss.xml', 'en/rss.xml']) {
    const rssXml = await readFile(path.join(distDir, rssFile), 'utf8');
    assert(
      rssXml.includes('<rss') && rssXml.includes('<channel>'),
      `dist/${rssFile} is missing <rss>/<channel>.`
    );
    assert(
      rssXml.includes('xmlns:atom="http://www.w3.org/2005/Atom"'),
      `dist/${rssFile} is missing xmlns:atom declaration.`
    );
    assert(
      rssXml.includes(`href="${siteOrigin}${basePrefix}/${rssFile}"`) &&
        rssXml.includes('rel="self"'),
      `dist/${rssFile} is missing atom:link rel="self" for ${siteOrigin}${basePrefix}/${rssFile}.`
    );
    assert(rssXml.includes('<item>'), `dist/${rssFile} has no <item> entries.`);
    assert(
      rssXml.includes(`${siteOrigin}${basePrefix}/`),
      `dist/${rssFile} is missing expected base URL ${siteOrigin}${basePrefix}/.`
    );
  }

  const pagefindEntryRaw = await readFile(
    path.join(distDir, 'pagefind', 'pagefind-entry.json'),
    'utf8'
  );
  const pagefindEntry = JSON.parse(pagefindEntryRaw);
  const indexedLangs = pagefindEntry?.languages ?? {};
  assert(
    (indexedLangs['zh-cn']?.page_count ?? 0) > 0 && (indexedLangs.en?.page_count ?? 0) > 0,
    `dist/pagefind/pagefind-entry.json missing expected zh-cn/en page counts: ${JSON.stringify(Object.keys(indexedLangs))}`
  );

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
  const rawJpgFiles = astroFiles.filter(entry => entry.isFile() && /\.jpg$/i.test(entry.name));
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

  const manifestChecks = [
    { file: 'site.webmanifest', startUrl: `${basePrefix}/`, lang: 'zh-CN' },
    { file: 'en/site.webmanifest', startUrl: `${basePrefix}/en/`, lang: 'en' },
  ];
  for (const check of manifestChecks) {
    const manifestRaw = await readFile(path.join(distDir, check.file), 'utf8');
    const manifest = JSON.parse(manifestRaw);
    assert(
      manifest.start_url === check.startUrl && manifest.scope === `${basePrefix}/`,
      `dist/${check.file} start_url/scope mismatch: expected ${check.startUrl} & ${basePrefix}/, got ${manifest.start_url} & ${manifest.scope}`
    );
    assert(
      manifest.lang === check.lang,
      `dist/${check.file} lang mismatch: expected ${check.lang}, got ${manifest.lang}`
    );
    assert(
      Array.isArray(manifest.icons) &&
        manifest.icons.length > 0 &&
        /** @type {Array<{ src?: unknown }>} */ (manifest.icons).every(
          icon => typeof icon?.src === 'string' && icon.src.startsWith(`${basePrefix}/`)
        ),
      `dist/${check.file} has invalid icon src paths.`
    );
  }

  console.log(
    `[verify:dist] PASS — ${parsedHtml.length} HTML pages, ${sitemapLocCount} sitemap URLs, ${bannerPictureCount} responsive AVIF/WebP banners, ${cssFiles.length} modular CSS files, Pagefind (${indexedLangs['zh-cn'].page_count} zh / ${indexedLangs.en.page_count} en), 0 broken links/anchors, 0 unused images.`
  );
}

main().catch(err => {
  console.error(`[verify:dist] FAIL — ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
