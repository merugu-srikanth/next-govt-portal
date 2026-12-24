'use client';

import React, { useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import { refreshSavedJob, toggleSavedJob, useIsSaved } from '@/lib/saved-jobs';

interface SaveButtonProps {
  job: { slug: string; title: string; organization: string; department: string; state?: string[]; totalVacancies?: number; lastDateToApply?: string };
  /** `icon` for lists, `text` for the job page. */
  variant?: 'icon' | 'text';
  className?: string;
}

/** Saves a job in this browser. */
export default function SaveButton({ job, variant = 'icon', className = '' }: SaveButtonProps) {
  const saved = useIsSaved(job.slug);
  const { slug, title, organization, department, totalVacancies, lastDateToApply } = job;
  const state = job.state && (job.state.length > 2 ? `${job.state.slice(0, 2).join(', ')} +${job.state.length - 2}` : job.state.join(', '));

  // Only the job page has the newest facts for certain
  useEffect(() => {
    if (variant === 'text') refreshSavedJob({ slug, title, organization, department, state, totalVacancies, lastDateToApply });
  }, [variant, slug, title, organization, department, state, totalVacancies, lastDateToApply]);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      title={saved ? 'Remove from saved jobs' : 'Save this job'}
      onClick={() => toggleSavedJob({ slug, title, organization, department, state, totalVacancies, lastDateToApply })}
      className={`${variant === 'icon' ? 'ga-save' : 'ga-save-text'} no-print ${className}`}
    >
      <Bookmark aria-hidden />
      {variant === 'text' && <span>{saved ? 'Saved' : 'Save job'}</span>}
    </button>
  );
}
