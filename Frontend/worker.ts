/**
 * Website entry: a page cache in front of the Next.js worker built by OpenNext.
 *
 * Rendering a page takes 1-3 seconds, so visitors get a stored copy from Cloudflare's edge cache at once.
 * After replying, the copy is checked in the background and rendered again when a job, page or setting was
 * saved in the admin panel (the API's content version changed) or when it is older than 10 minutes. So the
 * first visitor after an edit may still see the previous copy; the next one sees the edit.
 * The sitemap and robots.txt are never served from an outdated copy.
 *
 * Link clicks inside the site ask for a data version of the page (RSC); it is stored the same way.
 */
// @ts-expect-error: built by `opennextjs-cloudflare build`
import nextWorker from './.open-next/worker.js';

// @ts-expect-error: built by `opennextjs-cloudflare build`
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js';

interface Env {
  CF_VERSION_METADATA?: { id: string };
  INTERNAL_API_URL?: string;
  [key: string]: unknown;
}

/** A stored page is rendered again in the background after this long, even when nothing was edited. */
const FRESH_MS = 600_000;
/** A stored page older than this is not used at all. */
const KEEP_SECONDS = 6 * 3600;
const STRICT_TTL_SECONDS = 600;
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
    // Read by src/lib/api-fetch.ts: API answers are cached under this version
    (globalThis as { __contentVersion?: string }).__contentVersion = v;
    return v;
  }
  // API unreachable: keep using the last known version for a while rather than rendering every page.
  if (last && now - last.okAt < 5 * 60_000) return last.v;
  version = null;
  (globalThis as { __contentVersion?: string }).__contentVersion = undefined;
  return null;
}

type Ctx = { waitUntil(p: Promise<unknown>): void };

/** How long a visitor may wait for the version before the last known one is used. */
const VERSION_WAIT_MS = 700;
const LAST_VERSION_SECONDS = 6 * 3600;
const LAST_VERSION_KEY = 'https://govtcareeralerts.com/__last-content-version';

/**
 * The version for a visitor whose page is not stored yet. The API sleeps when nobody uses it and needs several
 * seconds to start; the visitor does not wait for that: the page is then built from the API answers kept under
 * the last known version. Returns null then: such a page is shown but not stored, as an answer could be missing.
 */
async function versionForVisitor(env: Env, ctx: Ctx, cache: Cache): Promise<string | null> {
  if (version && Date.now() - version.checkedAt < VERSION_CHECK_MS) return version.v;
  const asked = contentVersion(env).then(async (v) => {
    if (v) await cache.put(LAST_VERSION_KEY, new Response(v, { headers: { 'Cache-Control': `public, max-age=${LAST_VERSION_SECONDS}` } }));
    return v;
  });
  ctx.waitUntil(asked.catch(() => undefined));
  const quick = await Promise.race([asked, new Promise<undefined>((r) => setTimeout(() => r(undefined), VERSION_WAIT_MS))]);
  if (quick) return quick;
  const last = await (await cache.match(LAST_VERSION_KEY))?.text();
  if (!last) return asked;
  const shared = globalThis as { __contentVersion?: string };
  shared.__contentVersion ??= last;
  return null;
}

/** Added by apps and ads to shared links; the page is the same without them. */
const TRACKING = /^(utm_[a-z]+|fbclid|gclid|gbraid|wbraid|msclkid|igshid?|igsh|mc_[a-z]+|si|ref_src|_gl)$/i;

/** Headers that decide what a link click (RSC) response contains. */
const RSC_HEADERS = ['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-router-segment-prefetch', 'next-url'];

/** Public pages, the job list data and in-site navigation. Private paths are never stored. */
function isCacheable(request: Request, url: URL): boolean {
  if (request.method !== 'GET') return false;
  if (url.hostname !== SITE_HOST) return false;
  if (request.headers.has('authorization') || request.headers.has('next-action')) return false;
  if (url.pathname === '/api/job-list') return true;
  return !/^\/(api|_next|admin|login|search|uploads|cdn-cgi)(\/|$)/i.test(url.pathname);
}

const isStrict = (url: URL) => /^\/(sitemap[^/]*\.xml|robots\.txt)$/i.test(url.pathname);

async function hash(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function storable(res: Response): boolean {
  return (
    res.status === 200 &&
    !res.headers.has('set-cookie') &&
    /text\/html|text\/x-component|application\/json|application\/xml|text\/xml|text\/plain/i.test(res.headers.get('content-type') || '')
  );
}

function forVisitor(res: Response, state: string): Response {
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  out.headers.set('X-Edge-Cache', state);
  out.headers.delete('x-stored-at');
  out.headers.delete('x-content-version');
  return out;
}

function store(cache: Cache, key: Request, res: Response, v: string, seconds: number): Promise<void> {
  const copy = new Response(res.body, res);
  copy.headers.set('Cache-Control', `public, max-age=${seconds}`);
  copy.headers.set('x-stored-at', String(Date.now()));
  copy.headers.set('x-content-version', v);
  return cache.put(key, copy);
}

/** Pages being rendered again right now in this worker, so ten visitors do not start ten renders. */
const refreshing = new Set<string>();

async function refresh(request: Request, key: Request, cache: Cache, hit: { at: number; v: string }, env: Env, ctx: Ctx): Promise<void> {
  if (refreshing.has(key.url)) return;
  refreshing.add(key.url);
  try {
    const v = await contentVersion(env);
    if (!v || (v === hit.v && Date.now() - hit.at < FRESH_MS)) return;
    const res: Response = await nextWorker.fetch(request, env, ctx);
    if (storable(res)) await store(cache, key, res, v, KEEP_SECONDS);
    // Removed or moved page: drop the copy. On a server error keep it, so visitors still see the page.
    else if (res.status < 500) await cache.delete(key);
  } finally {
    refreshing.delete(key.url);
  }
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

    const cache = (caches as unknown as { default: Cache }).default;
    const keyUrl = new URL(url.toString());
    keyUrl.searchParams.set('__d', env.CF_VERSION_METADATA?.id || 'local');

    if (isStrict(url)) {
      const v = await contentVersion(env);
      if (!v) return nextWorker.fetch(request, env, ctx);
      keyUrl.searchParams.set('__cv', v);
      const key = new Request(keyUrl.toString());
      const hit = await cache.match(key);
      if (hit) return forVisitor(hit, 'HIT');
      const res: Response = await nextWorker.fetch(request, env, ctx);
      if (!storable(res)) return res;
      ctx.waitUntil(store(cache, key, res.clone(), v, STRICT_TTL_SECONDS));
      return forVisitor(res, 'MISS');
    }

    for (const name of [...keyUrl.searchParams.keys()]) if (TRACKING.test(name)) keyUrl.searchParams.delete(name);
    const rsc = RSC_HEADERS.map((h) => request.headers.get(h) || '');
    if (rsc.some(Boolean)) keyUrl.searchParams.set('__rsc', await hash(rsc.join('\n')));
    const key = new Request(keyUrl.toString());

    // What gets stored is rendered without the tracking parameters, so one copy serves every shared link
    const cleanUrl = new URL(url.toString());
    for (const name of [...cleanUrl.searchParams.keys()]) if (TRACKING.test(name)) cleanUrl.searchParams.delete(name);
    const clean = new Request(cleanUrl.toString(), { headers: request.headers });

    const hit = await cache.match(key);
    if (hit) {
      const seen = { at: Number(hit.headers.get('x-stored-at')) || 0, v: hit.headers.get('x-content-version') || '' };
      ctx.waitUntil(refresh(clean, key, cache, seen, env, ctx).catch((e) => console.error('page refresh failed', e)));
      return forVisitor(hit, 'HIT');
    }

    // First, so the page is never built from API copies of an older version
    const v = await versionForVisitor(env, ctx, cache);
    const res: Response = await nextWorker.fetch(clean, env, ctx);
    if (!v || !storable(res)) return res;
    ctx.waitUntil(store(cache, key, res.clone(), v, KEEP_SECONDS).catch((e) => console.error('page store failed', e)));
    return forVisitor(res, 'MISS');
  }
};
