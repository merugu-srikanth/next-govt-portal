'use client';

import AlertsLine from '@/components/app/AlertsLine';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Trash2, X } from 'lucide-react';
import { SAVED_EVENT, removeSavedJob, useSavedJobs, type SavedJob } from '@/lib/saved-jobs';
import { formatDate } from '@/lib/job-format';
import { toIsoDate } from '@/lib/site-config';
import { useTodayEpochMs } from '@/lib/use-today';
import OrgTile from './OrgTile';

function deadline(job: SavedJob, nowMs: number | null): { text: string; tone: string } {
  const iso = toIsoDate(job.lastDateToApply || '');
  if (!iso || nowMs === null) return { text: 'Last date in notice', tone: '' };
  const days = Math.ceil((new Date(`${iso}T23:59:59+05:30`).getTime() - nowMs) / 86400000);
  if (days < 0) return { text: `Closed ${formatDate(job.lastDateToApply)}`, tone: 'off' };
  if (days <= 5) return { text: days === 0 ? 'Closes today' : `Apply by ${formatDate(job.lastDateToApply)}, ${days} day${days === 1 ? '' : 's'} left`, tone: 'hot' };
  return { text: `Apply by ${formatDate(job.lastDateToApply)}`, tone: '' };
}

/** Saved jobs, shown over the current page. It has no address of its own: the list belongs to this browser only. */
export default function SavedPanel() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const jobs = useSavedJobs();
  const nowMs = useTodayEpochMs();

  useEffect(() => {
    const open = () => {
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener(SAVED_EVENT, open);
    return () => window.removeEventListener(SAVED_EVENT, open);
  }, []);

  useEffect(() => ref.current?.close(), [pathname]);

  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="ga-saved no-print" aria-labelledby="saved-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="ga-saved-box">
        <div className="ga-saved-head">
          <div role="heading" aria-level={2} id="saved-title">Saved jobs {jobs.length > 0 && <span>{jobs.length}</span>}</div>
          <button type="button" onClick={close} aria-label="Close saved jobs"><X aria-hidden /></button>
        </div>
        {jobs.length === 0 ? (
          <div className="ga-saved-empty">
            <Bookmark aria-hidden />
            <b>No saved jobs yet</b>
            <p>Tap the bookmark on any job to keep it here. You do not need to log in.</p>
            <Link href="/govt-jobs" onClick={close} className="ga-wide">Browse all jobs</Link>
            <AlertsLine onClick={close} />
          </div>
        ) : (
          <>
            <ul>
              {jobs.map((job) => {
                const d = deadline(job, nowMs);
                return (
                  <li key={job.slug}>
                    <OrgTile department={job.department} />
                    <div className="ga-info">
                      <Link href={`/jobs/${job.slug}`} prefetch={false} onClick={close}>{job.title}</Link>
                      <small>{[job.state, job.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} post${job.totalVacancies === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ') || job.organization}</small>
                      <small data-tone={d.tone}>{d.text}</small>
                    </div>
                    <button type="button" onClick={() => removeSavedJob(job.slug)} aria-label={`Remove ${job.title}`} title="Remove"><Trash2 aria-hidden /></button>
                  </li>
                );
              })}
            </ul>
            <p className="ga-saved-note">Saved in this browser only. Clearing browser data removes this list.</p>
          </>
        )}
      </div>
    </dialog>
  );
}
