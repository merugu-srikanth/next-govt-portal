'use client';

import React from 'react';
import Link from 'next/link';
import { JobNotification } from '@/types/job';
import { ChevronRight } from 'lucide-react';
import Emblem from './Emblem';
import OrgTile from './app/OrgTile';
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
        <span className="lg:hidden"><OrgTile department={job.department} /></span>
        <div className="shrink-0 max-lg:hidden">
          <Emblem type={job.orgAbbreviation || job.logoText} size={42} />
        </div>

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

          <p className="lg:hidden ga-jobrow-meta">
            <span>{job.state.length > 2 ? `${job.state.slice(0, 2).join(', ')} +${job.state.length - 2}` : job.state.join(', ')}</span>
            {job.totalVacancies ? <span>{job.totalVacancies.toLocaleString('en-IN')} post{job.totalVacancies === 1 ? '' : 's'}</span> : null}
            <span>{lastDateDisplay ? `${job.status === 'Closed' ? 'Closed' : 'Apply by'} ${formatDate(lastDateDisplay)}` : 'See notice'}</span>
          </p>

          <div className="flex items-center gap-1.5 mt-1 overflow-hidden flex-nowrap max-lg:mt-1.5 max-lg:flex-wrap">
            {job.cadreTag && (
              <span className="bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]/80 text-[10px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 leading-none">
                {job.cadreTag}
              </span>
            )}
            <span className="bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]/80 text-[10px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 leading-none">
              {job.orgType}
            </span>
            <span className="max-lg:hidden bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]/80 text-[10px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 leading-none">
              {job.state.join(', ')}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Columns */}
      <div className="hidden lg:flex items-center gap-4 lg:gap-6 shrink-0 text-center">
        <div className="w-16">
          <span className="block font-black text-slate-900 text-xs sm:text-sm leading-tight">
            {job.totalVacancies ? job.totalVacancies.toLocaleString('en-IN') : '—'}
          </span>
          <span className="block text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
            Vacancies
          </span>
        </div>

        <div className="w-20">
          <span className="block font-bold text-slate-800 text-[11px] sm:text-xs leading-tight">
            {applyStartDisplay}
          </span>
          <span className="block text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
            Apply Start
          </span>
        </div>

        <div className="w-20">
          <span className="block font-bold text-slate-800 text-[11px] sm:text-xs leading-tight">
            {lastDateDisplay}
          </span>
          <span className="block text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
            Last Date
          </span>
        </div>
      </div>

      {/* Right Column: Always let students inspect eligibility details cleanly */}
      <ChevronRight className="lg:hidden ga-chevron" aria-hidden />
      <div className="max-lg:hidden flex flex-col items-end sm:items-center justify-center shrink-0 min-w-[115px] gap-1">
        {job.isOngoing && (
          <span className="bg-[#dcfce7] text-[#15803d] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider leading-none">
            Ongoing
          </span>
        )}
        <Link
          href={`/jobs/${job.slug}`}
          className={`px-3.5 py-1.5 font-bold text-xs rounded-lg transition-all duration-200 text-center whitespace-nowrap leading-tight ${
            job.isNew
              ? 'bg-[#0070f3] hover:bg-blue-600 text-white shadow-2xs'
              : 'bg-[#eff6ff] hover:bg-blue-100 text-[#0070f3] border border-[#bfdbfe]'
          }`}
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
