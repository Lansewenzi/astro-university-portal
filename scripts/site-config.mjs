// @ts-check

/**
 * Normalizes a base path to `'/'` or `'/segment'`.
 * @param {string | undefined} rawBase
 * @returns {string}
 */
export function normalizeBasePath(rawBase) {
  const trimmed = (rawBase ?? '').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '/';
}

/**
 * Resolves canonical origin and base path from environment variables.
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ siteOrigin: string; basePath: string; basePrefix: string }}
 */
export function resolveSiteConfig(env = process.env) {
  const rawSiteUrl = (env.SITE_URL || 'https://www.gewutech.edu.cn').trim();
  const parsedSiteUrl = new URL(rawSiteUrl);
  const siteOrigin = parsedSiteUrl.origin;
  const rawEnvBase = (env.BASE_PATH ?? '').trim();
  const basePath = rawEnvBase
    ? normalizeBasePath(rawEnvBase)
    : normalizeBasePath(parsedSiteUrl.pathname);
  const basePrefix = basePath === '/' ? '' : basePath;

  return { siteOrigin, basePath, basePrefix };
}
