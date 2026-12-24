'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Clock,
  Users,
  ArrowRight,
  ExternalLink,
  Calendar
} from 'lucide-react';
import { JobNotification } from '@/types/job';
import { toIsoDate } from '@/lib/site-config';
import { formatDate } from '@/lib/job-format';
import { useTodayEpochMs } from '@/lib/use-today';

interface JobCardProps {
  job: JobNotification;
  viewMode?: 'grid' | 'list';
  /** Small card for 4-per-row grids. */
  compact?: boolean;
}

export default function JobCard({
  job,
  viewMode = 'grid',
  compact = false
}: JobCardProps) {
  const nowMs = useTodayEpochMs();

  const deadline = useMemo(() => {
    const iso = toIsoDate(job.lastDateToApply);
    if (!iso || nowMs === null) {
      return { text: `Last date ${formatDate(job.lastDateToApply) || 'in notice'}`, isUrgent: false };
    }
    const target = new Date(`${iso}T23:59:59+05:30`).getTime();
    const diff = Math.ceil((target - nowMs) / (1000 * 60 * 60 * 24));
    if (diff < 0) return { text: `Closed ${formatDate(job.lastDateToApply)}`, isUrgent: false };
    if (diff === 0) return { text: 'Closes Today', isUrgent: true };
    if (diff <= 5) return { text: `${diff} days left`, isUrgent: true };
    return { text: `${diff} days left`, isUrgent: false };
  }, [job.lastDateToApply, nowMs]);

  const getStatusBadge = () => {
    switch (job.status) {
      case 'Open':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Upcoming':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Closed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const accents = ['#1d4ed8', '#0f766e', '#7c3aed', '#be123c', '#b45309', '#0369a1'];
  const accent = accents[[...job.department].reduce((sum, c) => sum + c.charCodeAt(0), 0) % accents.length];

  if (compact) {
    const age = job.ageLimit?.split('(')[0].trim();
    const salary = job.salary?.includes('₹') ? job.salary.split('+')[0].split('(')[0].trim() : job.salary;
    const quals = job.qualifications || [];
    // Long labels (e.g. "Defence/Police") do not fit the badge: use initials instead
    const mark = job.logoText && job.logoText.length <= 5
      ? job.logoText
      : (job.logoText || job.department || job.organization || '?').split(/[\s/&-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase();
    return (
      <article
        style={{ borderTopColor: accent }}
        className="ga-card group relative flex h-full flex-col rounded-2xl border border-t-4 border-slate-200/90 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-900/5"
      >
        <div className="flex items-center gap-2.5">
          <div
            style={{ backgroundColor: accent }}
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl text-[11px] font-black tracking-wider text-white"
            title={job.logoText}
          >
            {mark}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-500" title={job.organization}>{job.organization}</p>
            <div className="mt-0.5 flex items-center gap-1">
              <span className="rounded-md border border-pink-200/80 bg-pink-50 px-1.5 py-px text-[10px] font-bold text-pink-700">{job.department}</span>
              <span className={`rounded-md border px-1.5 py-px text-[10px] font-semibold ${getStatusBadge()}`}>{job.status}</span>
            </div>
          </div>
        </div>

        <Link href={`/jobs/${job.slug}`} className="mt-3 block transition group-hover:text-blue-700">
          <h3 className="line-clamp-3 min-h-[3.75rem] text-[15px] font-bold leading-5 text-slate-900" title={job.title}>{job.title}</h3>
        </Link>

        <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
          <li className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
            <span className="truncate">{job.state.join(', ') || 'See notice'}</span>
          </li>
          <li className="flex items-center gap-1.5" title={job.ageLimit}>
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
            <span className="truncate">Age: {age || 'See notice'}</span>
          </li>
          {job.examDate && (
            <li className="flex items-center gap-1.5 font-medium text-blue-700">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">Exam: {formatDate(job.examDate)}</span>
            </li>
          )}
        </ul>

        <div className="mt-3 flex flex-wrap gap-1">
          {quals.slice(0, 2).map((q) => (
            <span key={q} className="max-w-full truncate rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{q}</span>
          ))}
          {quals.length > 2 && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">+{quals.length - 2}</span>}
          {job.isWalkIn && <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">Walk-in</span>}
        </div>

        <div className="mt-auto pt-3">
          <div className="border-t border-slate-100 pt-3">
            {salary && <p className="truncate text-sm font-bold text-slate-900" title={job.salary}>{salary}</p>}
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Users className="h-3 w-3 text-slate-400" aria-hidden />
                {job.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} posts` : 'Posts: see notice'}
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${deadline.isUrgent ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                {deadline.text}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/jobs/${job.slug}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              View Details <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <a
              href={job.officialApplyUrl || job.officialNotificationPdf}
              data-track="apply_click"
              data-label={job.title}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              title={`Official apply portal for ${job.organization}`}
              aria-label={`Apply online on official ${job.organization} website`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      style={{ borderTopColor: accent }}
      className={`ga-card group relative bg-white rounded-2xl border border-t-4 border-slate-200/90 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-200 p-5 flex flex-col justify-between ${
        viewMode === 'list' ? 'md:flex-row md:items-center gap-6' : 'gap-4'
      }`}
    >
      <div className="space-y-3.5 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: accent }}
              className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center font-black text-xs sm:text-sm shadow-xs shrink-0 tracking-wider`}
            >
              {job.logoText}
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 line-clamp-1">
                {job.organization}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="bg-pink-50 text-pink-700 border border-pink-200/80 text-[11px] font-bold px-2 py-0.5 rounded-md">
                  {job.department}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${getStatusBadge()}`}
                >
                  {job.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Link href={`/jobs/${job.slug}`} className="block group-hover:text-blue-700 transition">
          <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug line-clamp-2">
            {job.title}
          </h3>
        </Link>

        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-3 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{job.state.join(', ')}</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Age: {job.ageLimit?.split('(')[0].trim() || 'See notice'}</span>
          </span>
          {job.examDate && (
            <>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1 text-blue-700 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>Exam: {formatDate(job.examDate)}</span>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {job.qualifications.map((q) => (
            <span
              key={q}
              className="bg-slate-100 text-slate-700 font-medium text-[11px] px-2.5 py-0.5 rounded-md"
            >
              {q}
            </span>
          ))}
          {job.isWalkIn && (
            <span className="bg-amber-100 text-amber-900 font-semibold text-[11px] px-2.5 py-0.5 rounded-md">
              Walk-in Direct
            </span>
          )}
        </div>
      </div>

      <div
        className={`pt-3 border-t border-slate-100 flex flex-wrap items-end justify-between gap-3 ${
          viewMode === 'list' ? 'md:pt-0 md:border-t-0 md:flex-col md:items-end md:justify-center' : ''
        }`}
      >
        <div className="min-w-0 flex-1 basis-40">
          <div className="line-clamp-2 break-words text-sm font-bold leading-snug text-slate-900" title={job.salary}>
            {job.salary.includes('₹')
              ? job.salary.split('+')[0].split('(')[0].trim()
              : job.salary}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-400" />
              {job.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} posts` : 'Posts: see notice'}
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                deadline.isUrgent
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {deadline.text}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/jobs/${job.slug}`}
            className="bg-slate-900 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href={job.officialApplyUrl || job.officialNotificationPdf}
            data-track="apply_click"
            data-label={job.title}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer"
            title={`Official apply portal for ${job.organization}`}
            aria-label={`Apply online on official ${job.organization} website`}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
