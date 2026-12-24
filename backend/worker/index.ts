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
/** Set once the Express server is listening in this isolate. */
let listening = false;
let started: Promise<void> | null = null;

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
      // A reset Durable Object can be rebuilt in the same isolate, where the server is already listening:
      // start it once per isolate (listening twice crashed every request with EADDRINUSE).
      if (!started) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const loading = (async () => {
          await JsonStore.init();
          const { default: app } = await import('../src/app');
          // A late attempt that finishes after a retry began must not listen twice (EADDRINUSE)
          if (!listening) {
            listening = true;
            app.listen(PORT);
          }
        })();
        // Give up before the platform does (30 s), so the next request starts a fresh attempt instead of
        // waiting on one that hangs
        const limit = new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Data store did not load within 25 s')), 25000);
        });
        started = Promise.race([loading, limit])
          .finally(() => clearTimeout(timer))
          .catch((e) => {
            started = null;
            throw e;
          });
      }
      await started;
      await this.syncAlarm();
    });
  }

  /** Wakes this object at the time of the next scheduled job (or clears the alarm when there is none). */
  private async syncAlarm(): Promise<void> {
    const { JobModel } = await import('../src/models/job.model');
    const next = JobModel.nextScheduledAt();
    const current = await this.ctx.storage.getAlarm();
    if (next === null) {
      if (current !== null) await this.ctx.storage.deleteAlarm();
      return;
    }
    const at = Math.max(next, Date.now() + 1000);
    if (current !== at) await this.ctx.storage.setAlarm(at);
  }

  /** Publishes the scheduled jobs that are due. Cloudflare retries this when it throws (e.g. MongoDB unreachable). */
  async alarm(): Promise<void> {
    await this.ready;
    const { JobModel } = await import('../src/models/job.model');
    const result = await JobModel.publishDue();
    await JsonStore.flush();
    console.log(`[schedule] published ${result.published.length}, failed ${result.failed.length}`);
    await this.syncAlarm();
  }

  async fetch(request: Request): Promise<Response> {
    await this.ready;
    const response = await handleAsNodeRequest(PORT, request);
    // Reads and visit counters reply at once; their saves still finish in the background.
    // Only editing requests wait until their own changes are in MongoDB. (Waiting on every request made
    // public pages hang behind the queue of saves when traffic grew.)
    const path = new URL(request.url).pathname;
    const readOnly = request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS';
    if (readOnly || path === '/public/pageview') this.ctx.waitUntil(JsonStore.flush());
    else {
      await JsonStore.flush();
      await this.syncAlarm();
    }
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

    // The browser's permission check before each cross-site request (same answer as src/app.ts gives) is answered
    // here, near the visitor. Browsers then remember it for 2 hours.
    const origin = request.headers.get('origin');
    if (request.method === 'OPTIONS' && origin && request.headers.has('access-control-request-method')) {
      const allowed = `${env.CORS_ORIGIN || ''},${env.ADMIN_CORS_ORIGIN || ''}`.split(',').map((o) => o.trim());
      if (allowed.includes(origin)) {
        return new Response(null, {
          status: 204,
          headers: {
            'access-control-allow-origin': origin,
            'access-control-allow-credentials': 'true',
            'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
            'access-control-allow-headers': 'Content-Type,Authorization',
            'access-control-max-age': '7200',
            vary: 'Origin'
          }
        });
      }
    }

    // Rate limits key on the client IP: pass Cloudflare's verified visitor IP (and drop any client-sent one).
    const headers = new Headers(request.headers);
    headers.set('x-forwarded-for', request.headers.get('cf-connecting-ip') || '0.0.0.0');
    headers.set('x-forwarded-proto', url.protocol.replace(':', ''));

    const stub = env.PORTAL_API.get(env.PORTAL_API.idFromName(env.STORE_INSTANCE || 'main'), { locationHint: 'apac' });
    return stub.fetch(new Request(request, { headers }));
  }
};
