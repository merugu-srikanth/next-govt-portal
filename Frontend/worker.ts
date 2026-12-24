/**
 * Website entry: a page cache in front of the Next.js worker built by OpenNext.
 *
 * Every page is rendered fresh by Next (force-dynamic), which takes 1-3 seconds. Visitors get
 * the same page anyway, so the rendered HTML is kept in Cloudflare's edge cache of the visitor's
 * city and served from there for up to 10 minutes.
 *
 * Edits show up at once: the cache key includes the API's content version, which changes whenever
 * a job, page or setting is saved in the admin panel. A new version means a new key, so the next
 * visitor gets a freshly rendered page.
 */
// @ts-expect-error: built by `opennextjs-cloudflare build`
import nextWorker from './.open-next/worker.js';

// @ts-expect-error: built by `opennextjs-cloudflare build`
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js';

interface Env {
  INTERNAL_API_URL?: string;
  [key: string]: unknown;
}

const EDGE_TTL_SECONDS = 600;
const VERSION_CHECK_MS = 15_000;

/** v = content version, okAt = last time the API confirmed it, checkedAt = last time any request asked. */
let version: { v: string; okAt: number; checkedAt: number } | null = null;

async function loadVersion(env: Env): Promise<string | null> {
  const api = (env.INTERNAL_API_URL || 'https://api.govtcareeralerts.com').replace(/\/+$/, '');
  try {
    const res = await fetch(`${api}/public/content-version`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(2500)
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { v?: number | string } };
    return json?.data?.v ? String(json.data.v) : null;
  } catch {
    return null;
  }
}

/**
 * The API's content version, checked about every 15 seconds per worker.
 * Each request awaits only its own fetch: Workers reject a promise that was created by another request
 * ("created by a request that has since ended"), which showed visitors and Google a 500 page.
 */
async function contentVersion(env: Env): Promise<string | null> {
  const now = Date.now();
  const last = version;
  if (last && now - last.checkedAt < VERSION_CHECK_MS) return last.v;
  // Requests arriving during this check keep using the last known version
  if (last) version = { ...last, checkedAt: now };
  const v = await loadVersion(env);
  if (v) {
    version = { v, okAt: Date.now(), checkedAt: Date.now() };
    return v;
  }
  // API unreachable: keep using the last known version for a while rather than rendering every page.
  if (last && now - last.okAt < 5 * 60_000) return last.v;
  version = null;
  return null;
}

/** Full page loads of public pages. Next's client-side navigation (RSC) requests and private paths are not cached. */
function isCacheable(request: Request, url: URL): boolean {
  if (request.method !== 'GET') return false;
  if (url.hostname !== 'govtcareeralerts.com') return false;
  if (url.searchParams.has('_rsc')) return false;
  if (request.headers.has('rsc') || request.headers.has('next-router-prefetch') || request.headers.has('authorization')) {
    return false;
  }
  if (/^\/(api|_next|admin|login|search|uploads)(\/|$)/i.test(url.pathname)) return false;
  return true;
}

const SITE_HOST = 'govtcareeralerts.com';

/**
 * www addresses and addresses ending in "/" go to the final page in ONE redirect. Next.js alone needs two
 * when the page has also moved (www -> no www -> new job address), and Google counts every extra step.
 */
async function singleHopRedirect(
  request: Request,
  url: URL,
  env: Env,
  ctx: { waitUntil(p: Promise<unknown>): void }
): Promise<Response | null> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const isWww = url.hostname === `www.${SITE_HOST}`;
  if (!isWww && url.hostname !== SITE_HOST) return null;
  if (/^\/(api|_next|uploads|cdn-cgi)(\/|$)/i.test(url.pathname)) return null;
  const path = `/${url.pathname.replace(/^\/+|\/+$/g, '')}`;
  if (!isWww && path === url.pathname) return null;

  let target = new URL(`https://${SITE_HOST}${path}${url.search}`);
  try {
    const probe: Response = await nextWorker.fetch(new Request(target, { headers: { accept: 'text/html' } }), env, ctx);
    const location = probe.headers.get('location');
    void probe.body?.cancel();
    if (probe.status >= 300 && probe.status < 400 && location) {
      const moved = new URL(location, target);
      if (moved.hostname === SITE_HOST) target = moved;
    }
  } catch {
    // Keep the cleaned address; it still ends at the right page
  }
  return target.toString() === url.toString() ? null : Response.redirect(target.toString(), 301);
}

export default {
  async fetch(request: Request, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
    const url = new URL(request.url);
    const moved = await singleHopRedirect(request, url, env, ctx);
    if (moved) return moved;
    if (!isCacheable(request, url)) return nextWorker.fetch(request, env, ctx);

    const v = await contentVersion(env);
    if (!v) return nextWorker.fetch(request, env, ctx);

    const keyUrl = new URL(url.toString());
    keyUrl.searchParams.set('__cv', v);
    const key = new Request(keyUrl.toString(), { method: 'GET' });
    const cache = (caches as unknown as { default: Cache }).default;

    const hit = await cache.match(key);
    if (hit) {
      const res = new Response(hit.body, hit);
      res.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      res.headers.set('X-Edge-Cache', 'HIT');
      return res;
    }

    const res: Response = await nextWorker.fetch(request, env, ctx);
    const type = res.headers.get('content-type') || '';
    const storable =
      res.status === 200 &&
      !res.headers.has('set-cookie') &&
      /text\/html|application\/xml|text\/xml|text\/plain/i.test(type);
    if (!storable) return res;

    const toStore = new Response(res.clone().body, res);
    toStore.headers.set('Cache-Control', `public, max-age=${EDGE_TTL_SECONDS}`);
    ctx.waitUntil(cache.put(key, toStore));

    const out = new Response(res.body, res);
    out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    out.headers.set('X-Edge-Cache', 'MISS');
    return out;
  }
};
