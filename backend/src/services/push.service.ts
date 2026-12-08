import { JobNotification } from '../types/job.types';
import { JobAlertSubscription } from '../types/common.types';
import { JsonStore } from '../utils/json-store';
import { SubscriptionModel } from '../models/subscription.model';
import { JobModel } from '../models/job.model';

/**
 * Job alerts sent as Firebase Cloud Messaging (FCM) web push notifications.
 *
 * An admin selects jobs and clicks "Send alerts". Each job goes only to subscribers whose interests match,
 * and a job is never sent twice to the same subscriber: every send is written to 'alert-sends.json'
 * (id = subscriber id + job id) and checked before sending.
 *
 * Settings (Worker vars / secrets):
 *   FIREBASE_PROJECT_ID, FIREBASE_SENDER_ID, FIREBASE_APP_ID  (vars, not secret)
 *   FIREBASE_SERVICE_ACCOUNT                                  (secret; the service account JSON, used to send)
 *   FIREBASE_WEB_API_KEY, FIREBASE_VAPID_KEY                  (optional; when missing, the web API key is read from
 *                                                              Firebase with the service account, and the browser uses
 *                                                              Firebase's default web push key)
 */

const SENDS_FILE = 'alert-sends.json';
/** Messages sent per request, to stay inside the Worker's sub-request limit. The admin panel repeats until done. */
const BATCH = 25;
const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://govtcareeralerts.com').replace(/\/+$/, '');

export interface AlertSend {
  id: string;
  subscriberId: string;
  jobId: string;
  sentAt: string;
  delivered: number;
}

const env = (name: string) => (process.env[name] || '').trim();

export function pushConfigured(): boolean {
  return Boolean(env('FIREBASE_SERVICE_ACCOUNT') && env('FIREBASE_PROJECT_ID'));
}

let webConfigCache: { apiKey: string; at: number } | null = null;

/** The web app's public API key: from FIREBASE_WEB_API_KEY, or read once from Firebase with the service account. */
async function webApiKey(): Promise<string> {
  if (env('FIREBASE_WEB_API_KEY')) return env('FIREBASE_WEB_API_KEY');
  if (webConfigCache && Date.now() - webConfigCache.at < 6 * 3600_000) return webConfigCache.apiKey;
  const res = await fetch(
    `https://firebase.googleapis.com/v1beta1/projects/${env('FIREBASE_PROJECT_ID')}/webApps/${env('FIREBASE_APP_ID')}/config`,
    { headers: { Authorization: `Bearer ${await accessToken()}` } }
  );
  const data = (await res.json().catch(() => ({}))) as { apiKey?: string; error?: { message?: string } };
  if (!res.ok || !data.apiKey) throw new Error(`Could not read the Firebase web config: ${data.error?.message || res.status}`);
  webConfigCache = { apiKey: data.apiKey, at: Date.now() };
  return data.apiKey;
}

/** What the website needs to ask the browser for a push token. `enabled: false` when push is not set up. */
export async function publicPushConfig() {
  const projectId = env('FIREBASE_PROJECT_ID');
  if (!pushConfigured() || !env('FIREBASE_APP_ID')) return { enabled: false };
  try {
    return {
      enabled: true,
      apiKey: await webApiKey(),
      // Empty = the browser uses Firebase's default web push key.
      vapidKey: env('FIREBASE_VAPID_KEY') || undefined,
      projectId,
      authDomain: `${projectId}.firebaseapp.com`,
      messagingSenderId: env('FIREBASE_SENDER_ID'),
      appId: env('FIREBASE_APP_ID')
    };
  } catch (err) {
    console.warn('[push] config', (err as Error).message);
    return { enabled: false };
  }
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const CENTRAL = /^(allindia|allindiacentralgovt|central|centralgovt|india)$/;

/** True when the job fits everything the subscriber chose. An empty choice means "all". */
export function jobMatches(job: JobNotification, sub: JobAlertSubscription): boolean {
  const quals = sub.preferredQualifications || [];
  if (quals.length && !quals.some((q) => norm(q) === 'anyqualification')) {
    const jobQuals = (job.qualifications || []).map((q) => norm(String(q)));
    // A job with no qualification listed is open to all.
    if (jobQuals.length && !quals.some((q) => jobQuals.includes(norm(q)))) return false;
  }

  const states = sub.preferredStates || [];
  if (states.length) {
    const jobStates = (job.state || []).map(norm);
    const isCentral = jobStates.length === 0 || jobStates.some((s) => CENTRAL.test(s));
    const wantsCentral = states.some((s) => CENTRAL.test(norm(s)));
    const stateHit = states.some((s) => jobStates.includes(norm(s)));
    if (!stateHit && !(wantsCentral && isCentral)) return false;
  }

  const depts = sub.preferredDepartments || [];
  if (depts.length) {
    const d = norm(String(job.department || ''));
    const known = ['bank', 'upsc', 'ssc', 'railway', 'defencepolice', 'psu', 'statepsc', 'judicial', 'postoffice', 'teaching', 'medical', 'research'];
    const hit = depts.some((x) => norm(x) === d || (norm(x) === 'other' && !known.includes(d)));
    if (!hit) return false;
  }

  const orgs = sub.preferredOrgTypes || [];
  if (orgs.length && job.orgType) {
    if (!orgs.some((o) => norm(o) === norm(String(job.orgType)))) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Sending through FCM HTTP v1
// ---------------------------------------------------------------------------

let cachedToken: { value: string; expires: number } | null = null;

const b64url = (data: ArrayBuffer | string) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/** OAuth access token for FCM, made from the service account (signed JWT, cached ~50 minutes). */
async function accessToken(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.value;
  const sa = JSON.parse(env('FIREBASE_SERVICE_ACCOUNT')) as { client_email: string; private_key: string; token_uri?: string };
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/firebase.readonly',
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    })
  );
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`));
  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${header}.${claims}.${b64url(sig)}`
  });
  const data = (await res.json()) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!res.ok || !data.access_token) throw new Error(`Firebase sign-in failed: ${data.error_description || res.status}`);
  cachedToken = { value: data.access_token, expires: Date.now() + (data.expires_in || 3600) * 1000 };
  return cachedToken.value;
}

function messageFor(job: JobNotification) {
  const posts = job.totalVacancies > 0 ? `${job.totalVacancies} posts` : '';
  const last = job.lastDateToApply ? `Last date: ${job.lastDateToApply}` : '';
  const body = [job.organization, posts, last].filter(Boolean).join(' · ');
  const url = `${SITE_URL}/jobs/${job.slug}?utm_source=push&utm_medium=alert`;
  return { title: job.title.slice(0, 120), body: body.slice(0, 220), url, jobId: job.id };
}

/** Sends one message to one browser token. 'gone' = the token no longer works and should be removed. */
async function sendToToken(token: string, msg: ReturnType<typeof messageFor>): Promise<'ok' | 'gone' | 'error'> {
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${env('FIREBASE_PROJECT_ID')}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        token,
        data: { title: msg.title, body: msg.body, url: msg.url, jobId: msg.jobId },
        webpush: { headers: { Urgency: 'high', TTL: '259200' }, fcm_options: { link: msg.url } }
      }
    })
  });
  if (res.ok) return 'ok';
  const text = await res.text();
  if (res.status === 404 || /UNREGISTERED|registration-token-not-registered/i.test(text)) return 'gone';
  if (res.status === 400 && /INVALID_ARGUMENT/.test(text) && /token/i.test(text)) return 'gone';
  console.warn('[push] send failed', res.status, text.slice(0, 200));
  return 'error';
}

// ---------------------------------------------------------------------------
// Plan + send
// ---------------------------------------------------------------------------

function loadSends(): AlertSend[] {
  return JsonStore.read<AlertSend[]>(SENDS_FILE, () => []);
}

interface JobPlan {
  jobId: string;
  title: string;
  matched: number;
  alreadySent: number;
  noDevice: number;
  toSend: number;
}

async function plan(jobIds: string[]) {
  const subs = (await SubscriptionModel.find()).filter((s) => s.isActive);
  const sent = new Set(loadSends().map((s) => s.id));
  const jobs: JobNotification[] = [];
  for (const id of Array.from(new Set(jobIds)).slice(0, 200)) {
    const job = await JobModel.findOne(id, true);
    if (job) jobs.push(job);
  }
  const perJob: JobPlan[] = [];
  const pending: { job: JobNotification; sub: JobAlertSubscription }[] = [];
  for (const job of jobs) {
    const row: JobPlan = { jobId: job.id, title: job.title, matched: 0, alreadySent: 0, noDevice: 0, toSend: 0 };
    for (const sub of subs) {
      if (!jobMatches(job, sub)) continue;
      row.matched++;
      if (sent.has(`${sub.id}:${job.id}`)) row.alreadySent++;
      else if (!(sub.pushTokens || []).length) row.noDevice++;
      else {
        row.toSend++;
        pending.push({ job, sub });
      }
    }
    perJob.push(row);
  }
  return { perJob, pending, notFound: jobIds.length - jobs.length, subscribers: subs.length };
}

export class PushService {
  /** What would happen if these jobs were sent now. Sends nothing. */
  public static async preview(jobIds: string[]) {
    const { perJob, pending, notFound, subscribers } = await plan(jobIds);
    return { configured: pushConfigured(), subscribers, notFound, perJob, toSend: pending.length };
  }

  /**
   * Sends up to BATCH alerts and records each one, so the same job never reaches the same subscriber twice.
   * Returns `remaining`; call again until it is 0.
   */
  public static async send(jobIds: string[], by?: string) {
    if (!pushConfigured()) throw new Error('Push notifications are not set up yet (Firebase settings missing).');
    const { pending } = await plan(jobIds);
    const batch = pending.slice(0, BATCH);
    let sent = 0;
    let failed = 0;
    const deadTokens = new Map<string, Set<string>>();
    const records: AlertSend[] = [];

    for (const { job, sub } of batch) {
      const msg = messageFor(job);
      let delivered = 0;
      for (const token of (sub.pushTokens || []).slice(0, 3)) {
        const r = await sendToToken(token, msg);
        if (r === 'ok') delivered++;
        else if (r === 'gone') {
          if (!deadTokens.has(sub.id)) deadTokens.set(sub.id, new Set());
          deadTokens.get(sub.id)!.add(token);
        }
      }
      if (delivered > 0) sent++;
      else failed++;
      // Recorded even when every device failed, so a broken device is not retried on every click.
      records.push({ id: `${sub.id}:${job.id}`, subscriberId: sub.id, jobId: job.id, sentAt: new Date().toISOString(), delivered });
    }

    if (records.length) JsonStore.write(SENDS_FILE, [...records, ...loadSends()]);
    let removedDevices = 0;
    for (const [subId, tokens] of deadTokens) removedDevices += await SubscriptionModel.removePushTokens(subId, tokens);
    if (by) console.log(`[push] ${by} sent ${sent} alerts (${failed} failed)`);

    return { sent, failed, removedDevices, remaining: Math.max(0, pending.length - batch.length) };
  }
}
