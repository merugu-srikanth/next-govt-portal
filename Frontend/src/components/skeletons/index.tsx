import React from 'react';
import * as Desktop from './desktop';
import * as Mobile from './mobile';
import './skeletons.css';

type Kind = 'Home' | 'JobList' | 'Job' | 'Directory' | 'ExamList' | 'Search' | 'Text';

/** Which skeleton looks like the page at this address. */
export function skeletonKind(path: string): Kind {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/') return 'Home';
  if (/^\/jobs\//.test(p)) return 'Job';
  if (/^\/jobs-by-(department|qualification|state)$/.test(p)) return 'Directory';
  if (/^\/(govt-jobs|walk-in-jobs|internships|apprenticeships)$|^\/jobs-by-\w+\//.test(p)) return 'JobList';
  if (/^\/(admit-cards|results|answer-keys|syllabus)$/.test(p)) return 'ExamList';
  if (p === '/search') return 'Search';
  return 'Text';
}

/** Covers the old page, below the header, from the tap on a link until the new page is ready. */
export function PageSkeleton({ path, top }: { path: string; top: number }) {
  const kind = skeletonKind(path);
  const D = Desktop[kind];
  const M = Mobile[kind];
  return (
    <div role="status" aria-label="Loading page" className="sk-screen" style={{ top }}>
      <div className="sk-desktop" aria-hidden><D /></div>
      <div className="sk-mobile" aria-hidden><M /></div>
    </div>
  );
}

/** Inside a page, while its full job list downloads. */
export function ListSkeleton({ cards = false }: { cards?: boolean }) {
  const D = cards ? Desktop.ListCards : Desktop.ListRows;
  const M = cards ? Mobile.ListCards : Mobile.ListRows;
  return (
    <div role="status" aria-label="Loading jobs" className="sk-inline">
      <div className="sk-desktop" aria-hidden><D /></div>
      <div className="sk-mobile" aria-hidden><M /></div>
    </div>
  );
}
