import type { JobNotification } from '@/types/job';
import { MAP_STATES, findMapState } from '@/lib/india-states';

/** The only fields job cards and list filters read. Everything else stays on the server. */
const CARD_FIELDS = [
  'id', 'slug', 'title', 'organization', 'orgAbbreviation', 'logoText', 'cadreTag', 'orgType', 'department', 'state',
  'totalVacancies', 'qualifications', 'postNames', 'salary', 'ageLimit', 'status', 'isNew', 'isWalkIn', 'isOngoing',
  'notificationDate', 'applyStartDate', 'lastDateToApply', 'examDate'
] as const;

export function toCardJob(job: JobNotification): JobNotification {
  const out: Record<string, unknown> = {};
  for (const key of CARD_FIELDS) {
    const v = (job as unknown as Record<string, unknown>)[key];
    if (v !== undefined && v !== null && v !== '' && v !== false) out[key] = v;
  }
  // The card's one official link: apply page, otherwise the notification
  const link = job.officialApplyUrl || job.officialNotificationPdf;
  if (link) out.officialApplyUrl = link;
  // Text and list fields the cards use without checking
  out.organization ??= '';
  out.department ??= '';
  out.status ??= 'Open';
  out.state ??= [];
  out.postNames ??= [];
  out.qualifications ??= [];
  out.totalVacancies ??= 0;
  out.lastDateToApply ??= '';
  return out as unknown as JobNotification;
}

export const isAllIndia = (job: Pick<JobNotification, 'state'>) => (job.state || []).some((s) => /all\s*india|central/i.test(s));

/** How many jobs name each state on the map (by state slug). */
export function countByState(jobs: Pick<JobNotification, 'state'>[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const job of jobs) {
    const seen = new Set<string>();
    for (const name of job.state || []) {
      const st = findMapState(name);
      if (st && !seen.has(st.slug)) {
        seen.add(st.slug);
        counts[st.slug] = (counts[st.slug] || 0) + 1;
      }
    }
  }
  return counts;
}

/** Still taking applications (or opening soon). Closed jobs stay on their own pages and in All Jobs. */
export const isOpenJob = (job: Pick<JobNotification, 'status'>) => job.status !== 'Closed';

export interface HomeStats {
  totalJobs: number;
  /** Jobs that are not closed. */
  openJobs: number;
  totalVacancies: number;
  totalDepartments: number;
  /** Jobs per map state (slug). */
  byState: Record<string, number>;
  /** Jobs open to all of India / central. */
  allIndia: number;
}

export const mapStateSlug = (name: string) => MAP_STATES.find((m) => m.name === name)?.slug || '';
