/**
 * Cloudflare Workers entry for the portal API.
 *
 * Every API request goes to ONE Durable Object instance ("main"). It runs the same Express app as the
 * Node server, keeps the data loaded from MongoDB in memory, and waits until each request's saves have
 * reached MongoDB before replying. Uploaded images are stored in the R2 bucket bound as UPLOADS and
 * served straight from the Worker at /uploads/<name>.
 */
import { DurableObject } from 'cloudflare:workers';
import { handleAsNodeRequest } from 'cloudflare:node';
import { JsonStore } from '../src/utils/json-store';

interface Env {
  PORTAL_API: DurableObjectNamespace<PortalApi>;
  UPLOADS: R2Bucket;
  /** Name of the API instance. Change it (wrangler vars) to start a fresh one that reloads all data from MongoDB. */
  STORE_INSTANCE?: string;
  [name: string]: unknown;
}

const PORT = 8080;

export class PortalApi extends DurableObject<Env> {
  private ready: Promise<void>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // The app reads its settings from process.env (vars and secrets).
    for (const [name, value] of Object.entries(env)) {
      if (typeof value === 'string') process.env[name] = value;
    }
    this.ready = ctx.blockConcurrencyWhile(async () => {
      JsonStore.setAssetStore(async (name, bytes, contentType) => {
        await env.UPLOADS.put(name, bytes, { httpMetadata: { contentType } });
      });
      await JsonStore.init();
      const { default: app } = await import('../src/app');
      app.listen(PORT);
    });
  }

  async fetch(request: Request): Promise<Response> {
    await this.ready;
    const response = await handleAsNodeRequest(PORT, request);
    await JsonStore.flush();
    return response;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname.startsWith('/uploads/')) {
      const name = decodeURIComponent(url.pathname.slice('/uploads/'.length));
      const object = name && !name.includes('/') ? await env.UPLOADS.get(name) : null;
      if (!object) return new Response('Not found', { status: 404 });
      return new Response(request.method === 'HEAD' ? null : object.body, {
        headers: {
          'content-type': object.httpMetadata?.contentType || 'application/octet-stream',
          'cache-control': 'public, max-age=31536000, immutable',
          etag: object.httpEtag,
          'cross-origin-resource-policy': 'cross-origin'
        }
      });
    }

    // Rate limits key on the client IP: pass Cloudflare's verified visitor IP (and drop any client-sent one).
    const headers = new Headers(request.headers);
    headers.set('x-forwarded-for', request.headers.get('cf-connecting-ip') || '0.0.0.0');
    headers.set('x-forwarded-proto', url.protocol.replace(':', ''));

    const stub = env.PORTAL_API.get(env.PORTAL_API.idFromName(env.STORE_INSTANCE || 'main'), { locationHint: 'apac' });
    return stub.fetch(new Request(request, { headers }));
  }
};
