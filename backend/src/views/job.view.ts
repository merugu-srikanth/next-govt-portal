import { JobNotification } from '../types/job.types';
import { checkQuality } from '../services/job-quality.service';
import { checkHumanised, checkSeo, humanisedIndex } from '../services/job-review.service';

export class JobView {
  /**
   * Format job for list/summary representation (card / row / table view)
   */
  public static renderSummary(job: JobNotification, withQuality = true) {
    return {
      id: job.id,
      slug: job.slug,
      title: job.title,
      organization: job.organization,
      orgAbbreviation: job.orgAbbreviation,
      orgType: job.orgType,
      logoText: job.logoText,
      logoBg: job.logoBg,
      cadreTag: job.cadreTag,
      department: job.department,
      state: job.state,
      totalVacancies: job.totalVacancies,
      qualifications: job.qualifications,
      postNames: job.postNames,
      salary: job.salary || job.salaryDisplay,
      salaryDisplay: job.salaryDisplay || job.salary,
      salaryNum: job.salaryNum,
      minAge: job.minAge,
      maxAge: job.maxAge,
      ageLimit: job.ageLimit,
      applicationFee: job.applicationFee,
      notificationDate: job.notificationDate,
      applyStartDate: job.applyStartDate,
      lastDateToApply: job.lastDateToApply,
      examDate: job.examDate,
      officialWebsite: job.officialWebsite,
      updates: job.updates,
      status: job.status,
      isWalkIn: job.isWalkIn,
      isFeatured: job.isFeatured,
      isNew: job.isNew,
      isOngoing: job.isOngoing,
      walkInInterviewDate: job.walkInInterviewDate,
      officialApplyUrl: job.officialApplyUrl,
      officialNotificationPdf: job.officialNotificationPdf || job.notificationPdfUrl,
      sourceAuthorityName: job.sourceAuthorityName,
      lastUpdated: job.lastUpdated,
      overview: job.overview,
      viewsCount: job.viewsCount || 0,
      seo: job.seo,
      origin: job.origin || 'manual',
      ingest: job.ingest ? { ...job.ingest, sourceData: undefined } : undefined,
      imageUrl: job.imageUrl,
      quality: withQuality ? checkQuality(job) : undefined,
      possibleDuplicates: job.possibleDuplicates,
      pageViews: job.pageViews,
      hasLiveVersion: Boolean(job.publishedSnapshot),
      approvalStatus: job.approvalStatus || 'approved',
      submittedBy: job.submittedBy,
      submittedAt: job.submittedAt,
      approvedBy: job.approvedBy,
      approvedAt: job.approvedAt,
      /** First time on the website (falls back to the last approval for older jobs). */
      publishedAt: job.firstPublishedAt || job.approvedAt,
      rejectionReason: job.rejectionReason,
      scheduledAt: job.scheduledAt,
      scheduleError: job.scheduleError,
      links: {
        apply: job.officialApplyUrl,
        pdf: job.officialNotificationPdf || job.notificationPdfUrl,
        portalDetails: `/jobs/${job.slug}`
      }
    };
  }

  /**
   * Format job for full detailed page representation
   */
  public static renderDetail(job: JobNotification) {
    return {
      ...job,
      salary: job.salary || job.salaryDisplay,
      salaryDisplay: job.salaryDisplay || job.salary,
      officialNotificationPdf: job.officialNotificationPdf || job.notificationPdfUrl,
      approvalStatus: job.approvalStatus || 'approved',
      publishedAt: job.firstPublishedAt || job.approvedAt,
      publishedSnapshot: undefined,
      quality: checkQuality(job),
      hasLiveVersion: Boolean(job.publishedSnapshot),
      canonicalUrl: job.seo?.canonicalUrl || `/jobs/${job.slug}`,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.overview,
        datePosted: job.notificationDate,
        validThrough: job.lastDateToApply ? `${job.lastDateToApply}T23:59:59+05:30` : undefined,
        hiringOrganization: {
          '@type': 'GovernmentOrganization',
          name: job.organization
        }
      }
    };
  }

  /** Removes review and source bookkeeping before anything reaches visitors. */
  public static renderPublic<T extends object>(rendered: T): T {
    const out = { ...rendered } as Record<string, unknown>;
    for (const key of ['ingest', 'quality', 'seoCheck', 'humanised', 'hasLiveVersion', 'publishedSnapshot', 'submittedBy', 'submittedAt', 'approvedBy', 'rejectionReason', 'scheduledAt', 'scheduledBy', 'scheduledDespiteDuplicate', 'scheduleError', 'origin', 'sourceHistory', 'possibleDuplicates', 'pageViews']) {
      delete out[key];
    }
    return out as T;
  }

  /** Website lists (?slim=1): no detail fields, so hundreds of jobs load quickly. Keeps seo.noIndex, which lists and the sitemap need. */
  public static renderPublicSlim(job: JobNotification) {
    const out = this.renderPublic(this.renderSummary(job, false)) as Record<string, unknown>;
    for (const key of ['links', 'overview', 'salaryDisplay', 'applicationFee', 'officialWebsite', 'imageUrl', 'viewsCount', 'approvalStatus', 'sourceAuthorityName', 'walkInInterviewDate', 'logoBg']) delete out[key];
    if (job.seo?.noIndex) out.seo = { noIndex: true };
    else delete out.seo;
    return out;
  }

  public static renderList(jobs: JobNotification[]) {
    return jobs.map((j) => this.renderSummary(j));
  }

  /** Admin lists: adds how complete the SEO is and which long texts were humanised. Never sent to visitors. */
  public static renderAdminList(jobs: JobNotification[]) {
    const index = humanisedIndex();
    return jobs.map((j) => ({ ...this.renderSummary(j), seoCheck: checkSeo(j), humanised: checkHumanised(j, index) }));
  }
}
