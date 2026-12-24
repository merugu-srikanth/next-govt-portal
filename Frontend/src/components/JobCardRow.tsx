'use client';

import React from 'react';
import Link from 'next/link';
import { JobNotification } from '@/types/job';
import { CalendarDays } from 'lucide-react';
import OrgTile from './app/OrgTile';
import SaveButton from './app/SaveButton';
import { formatDate } from '@/lib/job-format';

interface JobCardRowProps {
  job: JobNotification;
}

export default function JobCardRow({ job }: JobCardRowProps) {
  const applyStartDisplay = job.applyStartDate || job.notificationDate;
  const lastDateDisplay = job.lastDateToApply;

  return (
    <div
      className={`ga-jobrow bg-white rounded-xl border border-slate-200/85 hover:border-blue-400/80 job-card-interactive px-3.5 py-2.5 flex items-center justify-between gap-3 min-h-[58px] ${
        job.isNew ? 'animate-latest-highlight' : ''
      }`}
    >
      {/* Left: Emblem + Title + Organization + Tags */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <OrgTile department={job.department} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {job.isNew && (
              <span className="bg-[#ffe4e6] text-[#be123c] text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 leading-none inline-flex items-center gap-1">
                New
              </span>
            )}
            <Link
              href={`/jobs/${job.slug}`}
              className="font-bold text-slate-900 text-xs sm:text-[13px] hover:text-[#0070f3] transition leading-snug truncate ga-jobrow-title"
              title={job.title}
            >
              {job.title}
            </Link>
          </div>

          <p className="text-[11px] text-slate-500 font-normal truncate leading-tight mt-0.5 ga-jobrow-org">
            {job.organization}
          </p>

          <p className="ga-jobrow-meta">
            <span>{job.state.length > 2 ? `${job.state.slice(0, 2).join(', ')} +${job.state.length - 2}` : job.state.join(', ')}</span>
            {job.totalVacancies ? <span>{job.totalVacancies.toLocaleString('en-IN')} post{job.totalVacancies === 1 ? '' : 's'}</span> : null}
            <span className="ga-meta-type">{[job.orgType, job.cadreTag].filter(Boolean).join(', ')}</span>
            <span className="ga-meta-date">{lastDateDisplay ? `${job.status === 'Closed' ? 'Closed' : 'Apply by'} ${formatDate(lastDateDisplay)}` : 'See notice'}</span>
          </p>

          <div className="lg:hidden flex items-center gap-1.5 mt-1.5 overflow-hidden flex-wrap">
            {job.cadreTag && (
              <span className="bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]/80 text-[10px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 leading-none">
                {job.cadreTag}
              </span>
            )}
            <span className="bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]/80 text-[10px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 leading-none">
              {job.orgType}
            </span>
          </div>
        </div>
      </div>

      <div className="ga-deadline">
        <span><CalendarDays aria-hidden /> {lastDateDisplay ? `${job.status === 'Closed' ? 'Closed' : 'Apply by'} ${formatDate(lastDateDisplay)}` : 'See notice'}</span>
        {applyStartDisplay && <small>Apply start {formatDate(applyStartDisplay)}</small>}
      </div>
      <SaveButton job={job} />
    </div>
  );
}
