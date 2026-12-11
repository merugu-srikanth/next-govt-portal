import { JobNotification } from '../types/job.types';

const IST_OFFSET_MS = 5.5 * 3600_000;

/** YYYY-MM-DD in India time for an ISO timestamp ('' if missing). */
export function istDay(iso?: string): string {
  if (!iso) return '';
  const t = Date.parse(iso);
  return Number.isFinite(t) ? new Date(t + IST_OFFSET_MS).toISOString().slice(0, 10) : '';
}

/** YYYY-MM-DD in India time, `daysAgo` days before today. */
export function istDaysAgo(daysAgo: number): string {
  return new Date(Date.now() + IST_OFFSET_MS - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

/**
 * When the job was first added. Job ids carry their creation time (job-<ms>-<random>), which stays the
 * same when a job is edited or resubmitted; older ids fall back to the submission time.
 */
export function addedAt(job: Pick<JobNotification, 'id'> & { submittedAt?: string }): string {
  const m = /^job-(\d{12,14})-/.exec(job.id || '');
  if (m) {
    const t = Number(m[1]);
    if (t > 1_500_000_000_000 && t < 4_000_000_000_000) return new Date(t).toISOString();
  }
  return job.submittedAt || '';
}

/** "today" | "7d" | "30d" | "90d" → first IST day included, or undefined. */
export function addedSinceFrom(value: unknown): string | undefined {
  switch (String(value || '')) {
    case 'today':
      return istDaysAgo(0);
    case 'yesterday':
      return istDaysAgo(1);
    case '7d':
      return istDaysAgo(6);
    case '30d':
      return istDaysAgo(29);
    case '90d':
      return istDaysAgo(89);
    default:
      return undefined;
  }
}
