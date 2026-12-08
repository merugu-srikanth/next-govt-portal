import React from 'react';
import { BookOpen, CalendarDays, Users, ClipboardCheck, ExternalLink, FileDown, Globe, ShieldAlert, Ticket, Trophy } from 'lucide-react';
import { JobNotification, JobUpdate, UpdateKind } from '@/types/job';
import { formatDate, hostName } from '@/lib/job-format';

type Row = {
  title: string;
  icon: React.ElementType;
  url?: string;
  action?: string;
  track?: string;
  primary?: boolean;
  /** Shown instead of a button when there is no link yet. */
  pending?: string;
  highlight?: boolean;
  detail?: string;
};

const UPDATE_ROWS: { kind: UpdateKind; title: string; icon: React.ElementType; action: string; pending: string }[] = [
  { kind: 'admitCard', title: 'Admit card / Hall ticket', icon: Ticket, action: 'Download', pending: 'Not released yet' },
  { kind: 'answerKey', title: 'Answer key', icon: ClipboardCheck, action: 'View', pending: 'Coming soon' },
  { kind: 'result', title: 'Result', icon: Trophy, action: 'Check result', pending: 'Not released yet' },
  { kind: 'syllabus', title: 'Syllabus / Exam pattern', icon: BookOpen, action: 'View', pending: 'Not available yet' },
  { kind: 'interview', title: 'Interview / Document verification', icon: Users, action: 'View schedule', pending: 'Not announced yet' }
];

/** Not every recruitment has these, so they are shown only once the team adds them. */
const ONLY_WHEN_SET = new Set<UpdateKind>(['interview']);

function updateRow(u: JobUpdate | undefined, base: (typeof UPDATE_ROWS)[number]): Row {
  // Rows the team has not set yet still tell visitors where things stand
  if (!u) return { title: base.title, icon: base.icon, pending: 'Coming soon', detail: 'Will be added here once the organisation releases it.' };
  const when = u.date ? formatDate(u.date) : '';
  if (u.status === 'released' && u.url)
    return { title: base.title, icon: base.icon, url: u.url, action: base.action, track: `${base.kind}_click`, detail: [when && `Released ${when}`, u.note].filter(Boolean).join(' • ') };
  return { title: base.title, icon: base.icon, pending: base.pending, detail: [u.note, when && `Expected ${when}`].filter(Boolean).join(' • ') };
}

const OFFICIAL_HOST = /(\.gov\.in|\.nic\.in|\.gov|\.ac\.in|\.edu\.in|\.res\.in|\.mil\.in|\.govt\.in|\.org\.in)$/i;

/** The organisation's home page: as given, or the official site the notification PDF is hosted on. */
function officialHome(job: JobNotification): { url?: string; derived: boolean } {
  if (job.officialWebsite) return { url: job.officialWebsite, derived: false };
  for (const link of [job.officialNotificationPdf, job.officialApplyUrl]) {
    try {
      const u = new URL(link || '');
      if (OFFICIAL_HOST.test(u.hostname)) return { url: `${u.protocol}//${u.hostname}/`, derived: true };
    } catch {
      // not a usable address
    }
  }
  return { derived: false };
}

/** How to apply when there is no online form: by email, by post / offline, or walk-in. */
function applyMode(job: JobNotification): { label: string; detail: string } {
  const text = [...(job.howToApply || []), job.descriptionHtml || '', job.overview || ''].join(' ').replace(/<[^>]+>/g, ' ');
  if (job.isWalkIn) return { label: 'Walk-in interview', detail: 'No online form: attend on the given date with your documents.' };
  if (/e-?mail|\[at\]|@[a-z0-9-]+\.(gov|nic|ac|org|com|in)\b/i.test(text)) return { label: 'Apply by email', detail: 'No online form: send the application by email. See How to apply and the official notice.' };
  if (/\b(speed post|registered post|by post|post to|offline|in person|by hand|send (it|the application) to)\b/i.test(text)) return { label: 'Apply offline / by post', detail: 'No online form: send the application to the address in the notice. See How to apply.' };
  return { label: 'See the official notice', detail: 'No online form link: the official notice explains how to apply.' };
}

/**
 * Official links and exam updates in one place, with the destination shown so visitors know where a click goes.
 * Anything not published yet says so instead of being left out.
 */
export default function ImportantLinks({ job }: { job: JobNotification }) {
  const closed = job.status === 'Closed';
  const applyWindow = [job.applyStartDate && `Starts ${formatDate(job.applyStartDate)}`, job.lastDateToApply && `last date ${formatDate(job.lastDateToApply)}`]
    .filter(Boolean)
    .join(', ');

  const home = officialHome(job);
  const mode = job.officialApplyUrl ? null : applyMode(job);

  const rows: Row[] = [
    {
      title: closed ? 'Application page (applications closed)' : mode ? 'How to apply' : 'Apply online',
      icon: ExternalLink,
      url: job.officialApplyUrl,
      action: closed ? 'Visit page' : 'Apply',
      track: 'apply_click',
      primary: !closed,
      pending: mode?.label ?? '',
      detail: mode ? [applyWindow, mode.detail].filter(Boolean).join(' • ') : applyWindow
    },
    { title: 'Official notification (PDF)', icon: FileDown, url: job.officialNotificationPdf, action: 'Open notice', track: 'pdf_click', pending: 'Not available' },
    { title: 'Official website', icon: Globe, url: home.url, action: 'Visit', track: 'website_click', pending: 'Not available', detail: home.derived ? 'Where the official notification is published' : undefined },
    {
      title: 'Exam date',
      icon: CalendarDays,
      pending: job.examDate ? formatDate(job.examDate) : 'To be announced',
      highlight: Boolean(job.examDate),
      detail: job.examDate ? 'As announced by the recruiting organisation; it can change.' : 'Will be updated here once the organisation announces it.'
    },
    ...UPDATE_ROWS.filter((r) => job.updates?.[r.kind]?.status !== 'not_applicable' && (job.updates?.[r.kind] || !ONLY_WHEN_SET.has(r.kind))).map((r) => updateRow(job.updates?.[r.kind], r))
  ];

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {rows.map(({ title, icon: Icon, url, action, track, primary, pending, highlight, detail }) => (
          <li key={title} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-blue-50 p-2 text-blue-700"><Icon className="h-4 w-4" aria-hidden /></span>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-slate-900">{title}</p>
                {url ? (
                  <p className="truncate text-xs text-slate-500">Opens {hostName(url)} in a new tab{detail ? ` • ${detail}` : ''}</p>
                ) : (
                  detail && <p className="text-xs text-slate-500">{detail}</p>
                )}
              </div>
            </div>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                data-track={track}
                data-label={job.title}
                className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold ${
                  primary ? 'bg-blue-700 text-white hover:bg-blue-800' : 'border border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                {action}
              </a>
            ) : (
              <span className={`inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-semibold ${highlight ? 'bg-blue-50 text-blue-900' : 'bg-slate-100 text-slate-600'}`}>
                {pending}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Check that the address belongs to the recruiting organisation before you enter personal details or pay a fee. Never share an OTP or card PIN.
      </p>
    </div>
  );
}
