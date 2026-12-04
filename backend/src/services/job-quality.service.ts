import { JobNotification } from '../types/job.types';
import { cleanUrl } from '../utils/sanitize';
import { isPastDate, toIsoDate } from '../utils/dates';

export interface QualityReport {
  /** Must be fixed before the job can be published. */
  blocking: string[];
  /** Worth reviewing; publishing is still allowed. */
  warnings: string[];
  score: number;
}

function isHomepageOnly(url: string): boolean {
  try {
    const u = new URL(url);
    return u.pathname === '/' && !u.search && !u.hash;
  } catch {
    return false;
  }
}

export function checkQuality(job: Partial<JobNotification>): QualityReport {
  const blocking: string[] = [];
  const warnings: string[] = [];
  const apply = cleanUrl(job.officialApplyUrl);
  const pdf = cleanUrl(job.officialNotificationPdf);

  if (!job.title?.trim()) blocking.push('Title is missing');
  if (!job.organization?.trim()) blocking.push('Organization is missing');
  if (!apply && !pdf) blocking.push('Official apply link or notification PDF is required');
  if (!toIsoDate(job.lastDateToApply) && !(job.isWalkIn && toIsoDate(job.walkInInterviewDate))) {
    blocking.push('Last date to apply (or walk-in date) is missing');
  }

  if (isPastDate(job.lastDateToApply)) warnings.push('Last date has already passed');
  if (!job.totalVacancies) warnings.push('Total vacancies not given');
  if (apply && isHomepageOnly(apply)) warnings.push('Apply link is only a website homepage');
  if (!pdf) warnings.push('Notification PDF link is missing');
  if (!job.descriptionHtml && !job.overview) warnings.push('No description');
  if (!job.vacancyDetails?.length) warnings.push('Post-wise vacancy table is empty');
  if (!job.eligibilityCriteria?.education) warnings.push('Eligibility is empty');
  if (!job.howToApply?.length) warnings.push('How to apply steps are empty');
  if ((job.seo?.metaTitle?.length || 0) > 65) warnings.push('SEO title is longer than 65 characters');
  if ((job.seo?.metaDescription?.length || 0) > 165) warnings.push('SEO description is longer than 165 characters');

  const score = Math.max(0, 100 - blocking.length * 25 - warnings.length * 7);
  return { blocking, warnings, score };
}
