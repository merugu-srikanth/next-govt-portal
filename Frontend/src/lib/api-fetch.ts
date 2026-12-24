/** OpenNext keeps the request's Cloudflare context here. Read directly: importing its package would add it to the browser's scripts. */
const CONTEXT = Symbol.for('__cloudflare-context__');

const TTL_SECONDS = 600;

/**
 * GET from the portal API. On Cloudflare the answer is kept in the edge cache of the visitor's city, under the
 * API's content version (set by worker.ts): pages are built from nearby copies instead of five or six trips to
 * the API, and any save in the admin panel changes the version, so the next build reads fresh data.
 */
export async function apiFetch(url: string): Promise<Response> {
  const load = () => fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } });
  const version = (globalThis as { __contentVersion?: string }).__contentVersion;
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (!version || !cache) return load();

  const key = `${url}${url.includes('?') ? '&' : '?'}__cv=${encodeURIComponent(version)}`;
  try {
    const hit = await cache.match(key);
    if (hit) return hit;
  } catch {
    return load();
  }
  const res = await load();
  if (res.status !== 200) return res;
  try {
    const copy = new Response(res.clone().body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL_SECONDS}` } });
    const context = (globalThis as Record<symbol, { ctx?: { waitUntil(p: Promise<unknown>): void } } | undefined>)[CONTEXT];
    context?.ctx?.waitUntil(cache.put(key, copy).catch(() => undefined));
  } catch {
    // Nothing stored; the answer itself is fine
  }
  return res;
}
