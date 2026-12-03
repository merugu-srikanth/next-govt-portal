import { JobNotification } from '../types/job.types';

export class JobView {
  /**
   * Format job for list/summary representation (card / row view)
   */
  public static renderSummary(job: JobNotification) {
    return {
      id: job.id,
      slug: job.slug,
      title: job.title,
      organization: job.organization,
      department: job.department,
      state: job.state,
      totalVacancies: job.totalVacancies,
      qualifications: job.qualifications,
      postNames: job.postNames,
      salaryDisplay: job.salaryDisplay,
      notificationDate: job.notificationDate,
      lastDateToApply: job.lastDateToApply,
      status: job.status,
      isWalkIn: job.isWalkIn,
      walkInInterviewDate: job.walkInInterviewDate,
      viewsCount: job.viewsCount || 0,
      links: {
        apply: job.officialApplyUrl,
        pdf: job.notificationPdfUrl,
        portalDetails: `/jobs/${job.slug}/`
      }
    };
  }

  /**
   * Format job for full detailed page representation
   */
  public static renderDetail(job: JobNotification) {
    return {
      ...job,
      canonicalUrl: `https://bharatrojgar-portal.in/jobs/${job.slug}/`,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.overview,
        datePosted: job.notificationDate,
        validThrough: `${job.lastDateToApply}T23:59:59Z`,
        hiringOrganization: {
          '@type': 'GovernmentOrganization',
          name: job.organization
        }
      }
    };
  }

  /**
   * Format array of jobs for list response
   */
  public static renderList(jobs: JobNotification[]) {
    return jobs.map((j) => this.renderSummary(j));
  }
}
