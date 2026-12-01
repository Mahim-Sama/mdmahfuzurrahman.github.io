/** Prefix a path inside /public with the site's base path (e.g. "/mdmahfuzurrahman.github.io/"). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
