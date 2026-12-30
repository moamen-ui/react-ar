/*
 * Addresses for the static export, which is served from a sub-folder
 * (GitHub Pages: /react-ar). next/link adds the base path by itself;
 * everything else (images, files, fetch) has to go through asset().
 */
export const basePath: string = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Origin + base path, without a trailing slash. */
export const siteUrl: string =
  (process.env.NEXT_PUBLIC_SITE_ORIGIN || '') + basePath;

/** '/images/a.png' -> '/react-ar/images/a.png'. Other addresses are unchanged. */
export function asset(src: string): string {
  if (typeof src === 'string' && src.startsWith('../')) {
    src = src.replace(/^(\.\.\/)+/, '/'); // '../images/a.png' in the tutorial
  }
  return typeof src === 'string' && src.startsWith('/') && !src.startsWith('//')
    ? basePath + src
    : src;
}

/** Route of a page without query, hash and trailing slash: '/learn/?a#b' -> '/learn'. */
export function cleanPath(asPath: string): string {
  const path = asPath.split(/[\?\#]/)[0];
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/** Pages of this site that react.dev does not have: no link to an English original. */
export function isOwnPage(path: string): boolean {
  return path === '/learn/glossary';
}
