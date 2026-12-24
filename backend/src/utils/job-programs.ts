import type { JobNotification } from '../types/job.types';

type ProgramFields = Pick<JobNotification, 'title' | 'postNames' | 'isWalkIn'>;

const text = (j: ProgramFields) => [j.title, ...(j.postNames || [])].join(' | ');

/** Same rules as the website's Internships and Apprenticeships pages (Frontend/src/lib/programs.ts): whole words only. */
export const isInternship = (j: ProgramFields): boolean => /\b(interns?|internships?)\b/i.test(text(j));
export const isApprenticeship = (j: ProgramFields): boolean => /\bapprentice(s|ship|ships)?\b/i.test(text(j));

export const JOB_PROGRAMS = ['regular', 'internship', 'apprenticeship', 'walk-in'] as const;
export type JobProgram = (typeof JOB_PROGRAMS)[number];

export function inProgram(job: ProgramFields, program: JobProgram): boolean {
  if (program === 'internship') return isInternship(job);
  if (program === 'apprenticeship') return isApprenticeship(job);
  if (program === 'walk-in') return Boolean(job.isWalkIn);
  return !isInternship(job) && !isApprenticeship(job) && !job.isWalkIn;
}
