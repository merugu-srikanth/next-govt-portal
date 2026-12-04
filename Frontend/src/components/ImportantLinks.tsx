import React from 'react';
import { ExternalLink, FileDown, Globe, ShieldAlert } from 'lucide-react';
import { JobNotification } from '@/types/job';
import { hostName } from '@/lib/job-format';

/** Official links with the destination shown, so visitors know where a click will take them. */
export default function ImportantLinks({ job }: { job: JobNotification }) {
  const closed = job.status === 'Closed';
  const links = [
    { title: closed ? 'Application page (applications closed)' : 'Apply on the official website', url: job.officialApplyUrl, action: closed ? 'Visit page' : 'Apply', icon: ExternalLink, track: 'apply_click', primary: !closed },
    { title: 'Official notification', url: job.officialNotificationPdf, action: 'Open notice', icon: FileDown, track: 'pdf_click', primary: false },
    { title: 'Organisation website', url: job.officialWebsite, action: 'Visit', icon: Globe, track: 'website_click', primary: false }
  ].filter((l) => Boolean(l.url));

  if (!links.length) return null;

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {links.map(({ title, url, action, icon: Icon, track, primary }) => (
          <li key={title} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-slate-900">{title}</p>
              <p className="truncate text-xs text-slate-500">Opens {hostName(url)} in a new tab</p>
            </div>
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
              <Icon className="h-4 w-4" aria-hidden />
              {action}
            </a>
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
