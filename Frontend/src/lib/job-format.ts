import { JobNotification } from '@/types/job';
import { toIsoDate } from '@/lib/site-config';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-12-31' -> '31 Dec 2026'. Text that is not a date is returned unchanged. */
export function formatDate(value?: string): string {
  if (!value) return '';
  const iso = toIsoDate(value);
  if (!iso) return value;
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? m} ${y}`;
}

/** Whole days from today (India) to the given date; null when it is not a date. */
export function daysUntil(value?: string): number | null {
  const iso = toIsoDate(value);
  if (!iso) return null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  return Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(today)) / 86_400_000);
}

export function hostName(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** A short summary made only from facts the notification actually has. */
export function jobSummary(job: JobNotification): string {
  const posts = job.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} vacancies` : 'recruitment';
  return [
    `${job.organization} has notified ${posts}${job.state.length ? ` for ${job.state.join(', ')}` : ''}.`,
    job.qualifications.length ? `Qualification: ${job.qualifications.join(', ')}.` : '',
    job.ageLimit ? `Age limit: ${job.ageLimit}.` : '',
    job.lastDateToApply
      ? `${job.status === 'Closed' ? 'Applications closed on' : 'Last date to apply:'} ${formatDate(job.lastDateToApply)}.`
      : ''
  ]
    .filter(Boolean)
    .join(' ');
}
