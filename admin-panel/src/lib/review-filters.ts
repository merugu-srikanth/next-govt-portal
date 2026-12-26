import type { JobNotification } from '../types';

export interface ReviewFilters {
  type: string;
  /** '' | '1h' … '24h' | today | yesterday | 7d | a date (YYYY-MM-DD) */
  added: string;
  source: string;
  state: string;
  /** '' = any number of posts */
  posts: string;
  /** '' | done (SEO 100%) | todo (below 100%) | an exact score */
  seo: string;
}

export const NO_FILTERS: ReviewFilters = { type: '', added: '', source: '', state: '', posts: '', seo: '' };

export const JOB_TYPES = [
  { value: 'regular', label: 'Jobs' },
  { value: 'internship', label: 'Internships' },
  { value: 'apprenticeship', label: 'Apprenticeships' },
  { value: 'walk-in', label: 'Walk-in' }
];

export const ADDED_OPTIONS = [
  ...[1, 2, 3, 5, 6, 12, 24].map((h) => ({ value: `${h}h`, label: `Last ${h} hr${h === 1 ? '' : 's'}` })),
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 days' }
];

const DAY = 86_400_000;
const indianDay = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** When the job came into the queue: added, or a live job edited again. */
export function queuedAt(job: JobNotification): number {
  const added = Number(/^job-(\d{12,14})-/.exec(job.id || '')?.[1]) || 0;
  return Math.max(added, Date.parse(job.submittedAt || '') || 0);
}

export function queuedLabel(job: JobNotification): string {
  const t = queuedAt(job);
  if (!t) return '';
  const time = new Date(t).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
  const day = indianDay(t);
  if (day === indianDay(Date.now())) return `Today ${time}`;
  if (day === indianDay(Date.now() - DAY)) return `Yesterday ${time}`;
  return `${new Date(t).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })} ${time}`;
}

/** Same rules as the Jobs page and the website (backend/src/utils/job-programs.ts). */
function isType(job: JobNotification, type: string): boolean {
  const text = [job.title, ...(job.postNames || [])].join(' | ');
  const intern = /\b(interns?|internships?)\b/i.test(text);
  const apprentice = /\bapprentice(s|ship|ships)?\b/i.test(text);
  if (type === 'internship') return intern;
  if (type === 'apprenticeship') return apprentice;
  if (type === 'walk-in') return Boolean(job.isWalkIn);
  return !intern && !apprentice && !job.isWalkIn;
}

function isAdded(job: JobNotification, added: string): boolean {
  const t = queuedAt(job);
  if (!t) return false;
  const now = Date.now();
  if (added === 'today') return indianDay(t) === indianDay(now);
  if (added === 'yesterday') return indianDay(t) === indianDay(now - DAY);
  if (added === '7d') return now - t <= 7 * DAY;
  const hours = /^(\d+)h$/.exec(added);
  return hours ? now - t <= Number(hours[1]) * 3_600_000 : indianDay(t) === added;
}

function isSeo(job: JobNotification, seo: string): boolean {
  const score = job.seoCheck?.score ?? 0;
  return seo === 'done' ? score === 100 : seo === 'todo' ? score < 100 : score === Number(seo);
}

export const postsOf = (job: JobNotification) => Number(job.totalVacancies) || 0;

export function filterQueue(jobs: JobNotification[], f: ReviewFilters): JobNotification[] {
  return jobs.filter(
    (j) =>
      (!f.type || isType(j, f.type)) &&
      (!f.added || isAdded(j, f.added)) &&
      (!f.source || (f.source === 'ai') === (j.origin === 'ai-scraper')) &&
      (!f.state || (j.state || []).includes(f.state)) &&
      (!f.seo || isSeo(j, f.seo)) &&
      (f.posts === '' || postsOf(j) === Number(f.posts))
  );
}
