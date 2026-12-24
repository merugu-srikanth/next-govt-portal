import React from 'react';
import Link from 'next/link';
import { Flame } from 'lucide-react';
import { JobNotification } from '@/types/job';
import { formatDate } from '@/lib/job-format';
import OrgTile from './app/OrgTile';
import SaveButton from './app/SaveButton';

/** Jobs most opened by visitors this week. Hidden until there is enough traffic. */
export default function TrendingJobs({ jobs }: { jobs: JobNotification[] }) {
  if (jobs.length < 3) return null;
  return (
    <section aria-labelledby="trending-heading" className="ga-trending min-w-0 max-w-full overflow-hidden bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4">
      <h2 id="trending-heading" className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-extrabold text-slate-900 mb-2.5">
        <Flame className="w-4 h-4 text-orange-600" aria-hidden="true" />
        Trending this week
        <span className="text-[11px] font-medium text-slate-600">· most opened by job seekers</span>
      </h2>
      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
        {jobs.map((job, i) => (
          <li key={job.id} className="flex min-w-0 items-center gap-1">
            <Link href={`/jobs/${job.slug}`} className="group flex min-w-0 flex-1 items-start gap-2.5 rounded-xl px-2 py-1.5 hover:bg-slate-50">
              <span className="ga-rank">
                <OrgTile department={job.department} />
                <span>{i + 1}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700 line-clamp-2 break-words">{job.title}</span>
                <span className="block text-[11px] text-slate-600 truncate">
                  {job.organization}
                  {job.lastDateToApply ? ` · Last date ${formatDate(job.lastDateToApply)}` : ''}
                </span>
              </span>
            </Link>
            <SaveButton job={job} />
          </li>
        ))}
      </ol>
    </section>
  );
}
