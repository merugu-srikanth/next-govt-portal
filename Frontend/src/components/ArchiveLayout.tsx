import React from 'react';
import ArchiveClient, { ArchiveClientProps } from './ArchiveClient';
import { JobNotification } from '@/types/job';
import { countByState, toCardJob } from '@/lib/card-job';
import { MAP_STATES, jobInState } from '@/lib/india-states';

const FIRST_CARDS = 24;

type ArchiveLayoutProps = Omit<ArchiveClientProps, 'firstJobs' | 'ids' | 'totalJobs' | 'totalVacancies' | 'baseCount' | 'stateCounts'> & {
  jobs: JobNotification[];
  canonicalUrl: string;
};

/** Counts everything on the server and sends the browser only the first cards of the list. */
export default function ArchiveLayout({ jobs, canonicalUrl: _canonical, ...props }: ArchiveLayoutProps) {
  const state = MAP_STATES.some((m) => m.slug === props.initialState) ? (props.initialState as string) : '';
  const base = state ? jobs.filter((j) => jobInState(j, state)) : jobs;
  const complete = jobs.length <= FIRST_CARDS;
  return (
    <ArchiveClient
      {...props}
      initialState={state}
      firstJobs={(complete ? jobs : base.slice(0, FIRST_CARDS)).map(toCardJob)}
      ids={complete ? undefined : jobs.map((j) => j.id)}
      totalJobs={jobs.length}
      totalVacancies={jobs.reduce((sum, j) => sum + (j.totalVacancies || 0), 0)}
      baseCount={base.length}
      stateCounts={props.showStateFilter ? countByState(jobs) : {}}
    />
  );
}
