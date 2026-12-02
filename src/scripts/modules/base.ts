export function getBasePrefix(): string {
  const trimmed = (import.meta.env.BASE_URL ?? '/').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}
