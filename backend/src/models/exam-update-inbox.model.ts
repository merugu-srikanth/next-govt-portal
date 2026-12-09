import { JsonStore } from '../utils/json-store';
import { cleanText, cleanUrl } from '../utils/sanitize';
import { toIsoDate } from '../utils/dates';
import { JobModel } from './job.model';
import { JobNotification } from '../types/job.types';

/** What the AI found: an update for an existing job (admit card, result...). Goes live only after an admin approves it. */
export const INBOX_KINDS = ['admitCard', 'answerKey', 'result', 'syllabus', 'interview', 'examDate'] as const;
export type InboxKind = (typeof INBOX_KINDS)[number];

export interface InboxCandidate {
  id: string;
  title: string;
  score: number;
}

export interface ExamUpdateSuggestion {
  id: string;
  source: string;
  externalId: string;
  kind: InboxKind;
  /** Notice title in our own records (never shown on the website). */
  title: string;
  organization?: string;
  examName?: string;
  notificationNo?: string;
  url: string;
  date?: string;
  note?: string;
  /** Best matching jobs, best first. */
  candidates: InboxCandidate[];
  jobId: string | null;
  status: 'pending' | 'approved' | 'rejected';
  receivedAt: string;
  decidedBy?: string;
  decidedAt?: string;
}

const FILE = 'exam-update-inbox.json';
const MAX_ITEMS = 2000;

/** Words that say what kind of notice it is, not which exam. */
const NOISE =
  /\b(admit|card|hall|ticket|call|letter|answer|key|keys|response|sheet|result|results|merit|list|cut|off|cutoff|score|scorecard|final|selection|syllabus|exam|exams|examination|pattern|date|dates|schedule|calendar|city|intimation|interview|document|verification|dv|skill|test|released|release|out|download|declared|link|active|notice|notification|recruitment|posts?|vacancy|vacancies|online|apply|for|of|the|and|in|to|a|an|new|latest|check|here|now)\b/g;

function words(value?: string): Set<string> {
  return new Set(
    (value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(NOISE, ' ')
      .split(' ')
      .filter((w) => w.length > 1)
  );
}

function score(want: Set<string>, job: JobNotification, notificationNo?: string): number {
  const have = words(`${job.title} ${job.organization || ''} ${(job as unknown as { orgAbbreviation?: string }).orgAbbreviation || ''}`);
  if (!want.size || !have.size) return 0;
  let shared = 0;
  for (const w of want) if (have.has(w)) shared++;
  let s = shared / want.size;
  // The same year must be present when the notice names one
  const years = [...want].filter((w) => /^20\d\d$/.test(w));
  if (years.length && !years.some((y) => have.has(y))) s *= 0.5;
  const no = (notificationNo || '').toLowerCase().replace(/\s+/g, '');
  if (no.length >= 3 && JSON.stringify(job).toLowerCase().replace(/\s+/g, '').includes(no)) s += 0.5;
  return Math.round(s * 100) / 100;
}

/** Jobs visitors can see, best match first. */
async function candidatesFor(text: string, notificationNo?: string): Promise<InboxCandidate[]> {
  const want = words(text);
  const jobs: JobNotification[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await JobModel.find({ onlyApproved: true, page, limit: 500 });
    jobs.push(...r.jobs);
    if (page >= r.meta.totalPages) break;
  }
  return jobs
    .map((j) => ({ id: j.id, title: j.title, score: score(want, j, notificationNo) }))
    .filter((c) => c.score >= 0.34)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

export class ExamUpdateInboxModel {
  private static load(): ExamUpdateSuggestion[] {
    return JsonStore.read<ExamUpdateSuggestion[]>(FILE, () => []);
  }

  private static save(items: ExamUpdateSuggestion[]): void {
    JsonStore.write(FILE, items.slice(0, MAX_ITEMS));
  }

  public static list(status?: string): ExamUpdateSuggestion[] {
    const items = this.load();
    return status ? items.filter((i) => i.status === status) : items;
  }

  /** Removes a suggestion for good. */
  public static remove(id: string): boolean {
    const items = this.load();
    const next = items.filter((i) => i.id !== id);
    if (next.length === items.length) return false;
    this.save(next);
    return true;
  }

  public static countPending(): number {
    return this.load().filter((i) => i.status === 'pending').length;
  }

  /** Adds or refreshes one suggestion from the scraper. */
  public static async receive(source: string, raw: Record<string, unknown>): Promise<{ externalId: string; result: 'created' | 'updated' | 'unchanged' | 'error'; id?: string; matched?: string | null; error?: string }> {
    const externalId = cleanText(raw.externalId, 80);
    const kind = String(raw.kind) as InboxKind;
    const url = cleanUrl(raw.url);
    if (!externalId) return { externalId: '', result: 'error', error: 'externalId is required' };
    if (!INBOX_KINDS.includes(kind)) return { externalId, result: 'error', error: 'Unknown kind' };
    if (!url) return { externalId, result: 'error', error: 'An official link is required' };

    const title = cleanText(raw.title, 300);
    const organization = cleanText(raw.organization, 200);
    const examName = cleanText(raw.examName, 200);
    const notificationNo = cleanText(raw.notificationNo, 80);
    const candidates = await candidatesFor(`${title} ${organization} ${examName}`, notificationNo);
    const wantedJob = cleanText(raw.jobId, 80);
    const fields = {
      kind,
      title,
      organization: organization || undefined,
      examName: examName || undefined,
      notificationNo: notificationNo || undefined,
      url,
      date: toIsoDate(raw.date) || undefined,
      note: cleanText(raw.note, 200) || undefined,
      candidates,
      jobId: candidates.some((c) => c.id === wantedJob) ? wantedJob : candidates[0]?.id ?? null
    };

    const items = this.load();
    const index = items.findIndex((i) => i.source === source && i.externalId === externalId);
    if (index >= 0) {
      if (items[index].status !== 'pending') return { externalId, result: 'unchanged', id: items[index].id };
      items[index] = { ...items[index], ...fields, receivedAt: new Date().toISOString() };
      this.save(items);
      return { externalId, result: 'updated', id: items[index].id, matched: candidates[0]?.title ?? null };
    }
    const item: ExamUpdateSuggestion = {
      id: `eu_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      source,
      externalId,
      status: 'pending',
      receivedAt: new Date().toISOString(),
      ...fields
    };
    this.save([item, ...items]);
    return { externalId, result: 'created', id: item.id, matched: candidates[0]?.title ?? null };
  }

  /** Records the admin's decision. The job itself is changed through the normal job editor path. */
  public static decide(id: string, status: 'approved' | 'rejected', by: string, jobId?: string): ExamUpdateSuggestion | null {
    const items = this.load();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return null;
    items[index] = {
      ...items[index],
      status,
      ...(jobId ? { jobId: cleanText(jobId, 80) } : {}),
      decidedBy: by,
      decidedAt: new Date().toISOString()
    };
    this.save(items);
    return items[index];
  }
}
