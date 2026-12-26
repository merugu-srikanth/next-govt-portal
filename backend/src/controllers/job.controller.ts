import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { JobService } from '../services/job.service';
import { JobModel, PossibleDuplicateError, PublishBlockedError } from '../models/job.model';
import { checkQuality } from '../services/job-quality.service';
import { JobNotification } from '../types/job.types';
import { ApiResponseView } from '../views/api-response.view';
import { JobView } from '../views/job.view';
import { JobQueryFilters, JobStatus, UPDATE_KINDS, UpdateKind } from '../types/job.types';

const UPDATE_KIND_SET = new Set<string>(UPDATE_KINDS);
import { ApprovalStatus } from '../types/common.types';
import { checkSeo } from '../services/job-review.service';
import { addedSinceFrom } from '../utils/job-dates';

export class JobController {
  private static buildFilters(req: Request, onlyApproved: boolean): JobQueryFilters {
    return {
      query: req.query.query as string | undefined,
      department: req.query.department as string | undefined,
      qualification: req.query.qualification as string | undefined,
      state: req.query.state as string | undefined,
      status: req.query.status as JobStatus | undefined,
      approvalStatus: onlyApproved
        ? 'approved'
        : ((req.query.approvalStatus as ApprovalStatus | 'all' | undefined) || 'all'),
      onlyApproved,
      origin: onlyApproved ? undefined : (req.query.origin as string | undefined),
      program: req.query.program as string | undefined,
      isWalkIn:
        req.query.isWalkIn !== undefined
          ? req.query.isWalkIn === 'true'
          : undefined,
      minSalary: req.query.minSalary
        ? parseInt(req.query.minSalary as string, 10)
        : undefined,
      maxSalary: req.query.maxSalary
        ? parseInt(req.query.maxSalary as string, 10)
        : undefined,
      update: UPDATE_KIND_SET.has(String(req.query.update)) ? (req.query.update as UpdateKind) : undefined,
      vacancies:
        req.query.vacancies !== undefined && req.query.vacancies !== '' && Number.isFinite(Number(req.query.vacancies))
          ? Number(req.query.vacancies)
          : undefined,
      seo: !onlyApproved && /^(done|todo|\d{1,3})$/.test(String(req.query.seo)) ? String(req.query.seo) : undefined,
      addedSince: onlyApproved ? undefined : addedSinceFrom(req.query.added),
      sortBy: req.query.sortBy as
        | 'relevance'
        | 'latest'
        | 'recently-added'
        | 'closing-soon'
        | 'vacancies-desc'
        | 'popular'
        | 'popular-week'
        | 'popular-today'
        | undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10
    };
  }

  /**
   * Public endpoint: returns ONLY admin-approved jobs
   */
  /** Public: jobs most opened this week (empty until there is enough traffic). */
  public static async getTrendingJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = Math.max(1, Math.min(12, Number(req.query.limit) || 6));
      const jobs = await JobModel.trending(limit);
      ApiResponseView.success(res, JobView.renderList(jobs).map((j) => JobView.renderPublic(j)), undefined, 'Trending jobs');
    } catch (error) {
      next(error);
    }
  }

  public static async getPublicJobs(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const filters = JobController.buildFilters(req, true);
      const { jobs, meta } = await JobService.getJobs(filters);
      const slim = req.query.slim === '1';
      const renderedJobs = jobs.map((j) => (slim ? JobView.renderPublicSlim(j) : JobView.renderPublic(JobView.renderSummary(j))));

      ApiResponseView.success(
        res,
        renderedJobs,
        meta,
        `Retrieved ${renderedJobs.length} approved recruitment notifications`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin endpoint: returns jobs across all approval statuses
   */
  public static async getAllJobs(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const filters = JobController.buildFilters(req, false);
      const { jobs, meta } = await JobService.getJobs(filters);
      // full=1: every field of each job (Excel download); otherwise the lighter list view
      const renderedJobs =
        req.query.full === '1'
          ? jobs.map((j) => ({ ...JobView.renderDetail(j), structuredData: undefined }))
          : JobView.renderAdminList(jobs);

      ApiResponseView.success(
        res,
        renderedJobs,
        meta,
        `Retrieved ${renderedJobs.length} recruitment notifications`
      );
    } catch (error) {
      next(error);
    }
  }

  /** GET /admin/jobs/updates: every job on the website with only what the Exam Updates page shows. */
  public static async getUpdateJobs(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { jobs } = await JobModel.find({ approvalStatus: 'all', sortBy: 'latest', limit: 5000, skipLookalikes: true });
      const live = jobs
        .filter((j) => j.approvalStatus === 'approved' || j.publishedSnapshot)
        .map((j) => ({
          id: j.id,
          slug: j.slug,
          title: j.title,
          organization: j.organization,
          status: j.status,
          examDate: j.examDate,
          updates: j.updates,
          approvalStatus: j.approvalStatus,
          hasLiveVersion: Boolean(j.publishedSnapshot)
        }));
      ApiResponseView.success(res, live);
    } catch (error) {
      next(error);
    }
  }

  /** GET /admin/jobs/seo-counts: how many jobs have each SEO score (same filters as the list, without the SEO filter). */
  public static async getSeoCounts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { jobs } = await JobModel.find({ ...JobController.buildFilters(req, false), seo: undefined, page: 1, limit: 5000, skipLookalikes: true });
      const counts = new Map<number, number>();
      for (const j of jobs) {
        const { score } = checkSeo(j);
        counts.set(score, (counts.get(score) || 0) + 1);
      }
      const data = [...counts].map(([score, n]) => ({ score, jobs: n })).sort((a, b) => b.score - a.score);
      ApiResponseView.success(res, data, undefined, 'SEO scores');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/jobs/vacancy-counts: how many jobs have each number of posts (same filters as the list,
   * without the vacancies filter), for the "Posts" dropdown.
   */
  public static async getVacancyCounts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = { ...JobController.buildFilters(req, false), vacancies: undefined, page: 1, limit: 500 };
      const counts = new Map<number, number>();
      for (let page = 1; page <= 100; page++) {
        const { jobs, meta } = await JobService.getJobs({ ...filters, page });
        for (const j of jobs) {
          const n = Number(j.totalVacancies) || 0;
          counts.set(n, (counts.get(n) || 0) + 1);
        }
        if (page >= meta.totalPages) break;
      }
      const data = [...counts.entries()].sort((a, b) => a[0] - b[0]).map(([vacancies, jobs]) => ({ vacancies, jobs }));
      ApiResponseView.success(res, data, undefined, `${data.length} different post counts`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/jobs/bulk-delete (superadmin): permanently deletes the given jobs.
   */
  public static async bulkDeleteJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ids = (req.body as { ids?: unknown })?.ids;
      if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) => typeof x === 'string')) {
        ApiResponseView.badRequest(res, 'ids must be a non-empty array of job ids.');
        return;
      }
      const count = await JobModel.bulkDelete(ids as string[]);
      ApiResponseView.success(res, { count }, undefined, `Deleted ${count} job${count === 1 ? '' : 's'}`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public detail endpoint: strictly returns only if approved
   */
  public static async getPublicJobBySlugOrId(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slugOrId } = req.params;
      const job = await JobService.getJobBySlugOrId(slugOrId, true);

      if (!job) {
        ApiResponseView.notFound(
          res,
          `Approved recruitment notification '${slugOrId}' was not found.`
        );
        return;
      }

      const relatedJobs = await JobService.getRelatedJobs(job, 3, true);
      const detailedJob = JobView.renderPublic(JobView.renderDetail(job));

      ApiResponseView.success(
        res,
        {
          ...detailedJob,
          relatedJobs: JobView.renderList(relatedJobs).map((j) => JobView.renderPublic(j))
        },
        undefined,
        `Details for ${job.title}`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin detail endpoint: returns job regardless of approval status
   */
  public static async getJobBySlugOrId(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slugOrId } = req.params;
      const job = await JobService.getJobBySlugOrId(slugOrId, false);

      if (!job) {
        ApiResponseView.notFound(
          res,
          `Recruitment notification with identifier '${slugOrId}' was not found.`
        );
        return;
      }

      const relatedJobs = await JobService.getRelatedJobs(job, 3, false);
      const detailedJob = JobView.renderDetail(job);

      ApiResponseView.success(
        res,
        {
          ...detailedJob,
          relatedJobs: JobView.renderList(relatedJobs)
        },
        undefined,
        `Details for ${job.title}`
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getPublicTaxonomies(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      // Admin-only numbers (drafts, pending, rejected) are not public.
      const { draftCount: _d, pendingApprovalCount: _p, rejectedCount: _r, ...taxonomies } = await JobService.getTaxonomies(true);
      ApiResponseView.success(
        res,
        taxonomies,
        undefined,
        'Approved taxonomy aggregations loaded successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async getTaxonomies(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const taxonomies = await JobService.getTaxonomies(false);
      ApiResponseView.success(
        res,
        taxonomies,
        undefined,
        'Taxonomy aggregations loaded successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/jobs (Creates as 'pending' — must be approved before appearing on Enduser)
   */
  public static async createJob(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { title, saveAsDraft, publishNow } = req.body;
      if (!title?.trim()) {
        ApiResponseView.badRequest(res, 'Title is required.');
        return;
      }

      const submittedBy = req.user?.email || 'admin';
      let job = await JobService.createJob(req.body, submittedBy, saveAsDraft ? 'draft' : 'pending');
      if (req.body.scheduleFor) {
        const s = await JobController.scheduleAfterSave(req, job, submittedBy);
        ApiResponseView.created(res, JobView.renderDetail(s.job), s.message);
        return;
      }
      if (publishNow && JobController.canPublish(req)) {
        job = await JobController.publishAfterSave(job, submittedBy, req.body.confirmDuplicate === true);
      }
      ApiResponseView.created(res, JobView.renderDetail(job), JobController.savedMessage(job, publishNow));
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/jobs/bulk (Bulk upload jobs -> all enter 'pending' with auto-slug & auto-SEO)
   */
  public static async bulkCreateJobs(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const items = Array.isArray(req.body) ? req.body : req.body?.jobs;
      if (!Array.isArray(items) || items.length === 0) {
        ApiResponseView.badRequest(
          res,
          'Provide a non-empty array of jobs in body.jobs (or root JSON array).'
        );
        return;
      }

      const submittedBy = req.user?.email || 'admin';
      const created = await JobService.bulkCreateJobs(items, submittedBy);

      ApiResponseView.created(
        res,
        {
          count: created.length,
          jobs: JobView.renderList(created)
        },
        `Bulk uploaded ${created.length} job notifications into Pending Approval queue`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /admin/jobs/:id (Updates job and resets to 'pending' for approval)
   */
  public static async updateJob(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const submittedBy = req.user?.email || 'admin';
      let updatedJob = await JobService.updateJob(id, req.body, submittedBy, Boolean(req.body?.saveAsDraft));

      if (!updatedJob) {
        ApiResponseView.notFound(
          res,
          `Cannot update: Job with id '${id}' not found.`
        );
        return;
      }

      if (req.body?.scheduleFor) {
        const s = await JobController.scheduleAfterSave(req, updatedJob, submittedBy);
        ApiResponseView.success(res, JobView.renderDetail(s.job), undefined, s.message);
        return;
      }
      // The editor's other buttons remove a schedule; edits from Excel keep it
      if (req.body?.cancelSchedule) updatedJob = (await JobModel.cancelSchedule(updatedJob.id)) || updatedJob;
      if (req.body?.publishNow && JobController.canPublish(req)) {
        updatedJob = await JobController.publishAfterSave(updatedJob, submittedBy, req.body.confirmDuplicate === true);
      }
      ApiResponseView.success(
        res,
        JobView.renderDetail(updatedJob),
        undefined,
        JobController.savedMessage(updatedJob, req.body?.publishNow)
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /admin/jobs/:id/approval
   */
  public static async updateJobApproval(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { approvalStatus, rejectionReason } = req.body as {
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };

      if (!['approved', 'rejected', 'pending', 'draft'].includes(approvalStatus)) {
        ApiResponseView.badRequest(
          res,
          'approvalStatus must be one of: approved, rejected, pending, draft.'
        );
        return;
      }

      const adminEmail = req.user?.email || 'admin';
      const updated = await JobService.setApproval(
        id,
        approvalStatus,
        adminEmail,
        rejectionReason,
        req.body?.confirmDuplicate === true
      );

      if (!updated) {
        ApiResponseView.notFound(res, `Job '${id}' not found.`);
        return;
      }

      ApiResponseView.success(
        res,
        JobView.renderDetail(updated),
        undefined,
        `Job marked as ${approvalStatus}`
      );
    } catch (error) {
      if (error instanceof PublishBlockedError) {
        ApiResponseView.error(res, error.message, 'PUBLISH_BLOCKED', 422, error.issues);
        return;
      }
      if (error instanceof PossibleDuplicateError) {
        ApiResponseView.error(res, error.message, 'POSSIBLE_DUPLICATE', 409, error.duplicates);
        return;
      }
      next(error);
    }
  }

  /**
   * POST /admin/jobs/bulk-approval
   */
  public static async bulkUpdateApproval(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { ids, approvalStatus, rejectionReason } = req.body as {
        ids: string[];
        approvalStatus: ApprovalStatus;
        rejectionReason?: string;
      };

      if (!Array.isArray(ids) || ids.length === 0) {
        ApiResponseView.badRequest(res, 'ids must be a non-empty array.');
        return;
      }
      if (!['approved', 'rejected', 'pending', 'draft'].includes(approvalStatus)) {
        ApiResponseView.badRequest(
          res,
          'approvalStatus must be one of: approved, rejected, pending, draft.'
        );
        return;
      }

      const adminEmail = req.user?.email || 'admin';
      const { count, skipped } = await JobService.bulkSetApproval(
        ids,
        approvalStatus,
        adminEmail,
        rejectionReason
      );

      ApiResponseView.success(
        res,
        { updatedCount: count, approvalStatus, skipped },
        undefined,
        skipped.length
          ? `${count} marked as ${approvalStatus}; ${skipped.length} skipped: ${skipped.slice(0, 5).map((s) => `${s.title} (${s.reason})`).join(' | ')}`
          : `${count} job notifications marked as ${approvalStatus}`
      );
    } catch (error) {
      next(error);
    }
  }

  private static canPublish(req: AuthenticatedRequest): boolean {
    return req.user?.role === 'superadmin' || req.user?.role === 'admin';
  }

  /** Saves the publish time right after saving; when the checks fail the job stays pending and unscheduled. */
  private static async scheduleAfterSave(
    req: AuthenticatedRequest,
    job: JobNotification,
    email: string
  ): Promise<{ job: JobNotification; message: string }> {
    const plain = (await JobModel.cancelSchedule(job.id)) || job;
    if (!JobController.canPublish(req)) return { job: plain, message: 'Saved for approval, but not scheduled: your role cannot publish' };
    try {
      const done = (await JobModel.schedule(job.id, String(req.body.scheduleFor), email, req.body.confirmDuplicate === true)) || plain;
      const when = new Date(done.scheduledAt || '').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
      return { job: done, message: `Scheduled. It goes live by itself on ${when} (India time)` };
    } catch (error) {
      if (error instanceof PublishBlockedError) return { job: plain, message: `Saved, but not scheduled: ${error.issues.join('; ')}` };
      if (error instanceof PossibleDuplicateError) return { job: plain, message: `Saved, but not scheduled: ${error.message}` };
      throw error;
    }
  }

  /** Publishes right after saving; if required details are missing the job stays unpublished. */
  private static async publishAfterSave(job: JobNotification, email: string, confirmDuplicate: boolean): Promise<JobNotification> {
    try {
      return (await JobService.setApproval(job.id, 'approved', email, undefined, confirmDuplicate)) || job;
    } catch (error) {
      if (error instanceof PublishBlockedError || error instanceof PossibleDuplicateError) return job;
      throw error;
    }
  }

  private static savedMessage(job: JobNotification, wantedPublish: unknown): string {
    if (job.approvalStatus === 'approved') return 'Saved and published';
    const issues = checkQuality(job).blocking;
    if (wantedPublish && issues.length) return `Saved but not published: ${issues.join('; ')}`;
    if (wantedPublish) return 'Saved but not published: possible duplicate, check the warning and approve again';
    return job.approvalStatus === 'draft' ? 'Saved as draft' : 'Saved and sent for approval';
  }

  /** POST /admin/jobs/:id/submit - send a draft for review */
  public static async submitJob(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await JobService.getJobBySlugOrId(req.params.id, false);
      if (!job || (job.approvalStatus !== 'draft' && job.approvalStatus !== 'rejected')) {
        ApiResponseView.badRequest(res, 'Only draft or rejected jobs can be submitted.');
        return;
      }
      const updated = await JobService.setApproval(job.id, 'pending', req.user?.email || 'admin');
      ApiResponseView.success(res, updated, undefined, 'Sent for approval');
    } catch (error) {
      next(error);
    }
  }

  /** POST /admin/jobs/:id/incoming - { apply: boolean } */
  public static async resolveIncoming(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const apply = req.body?.apply === true;
      const outcome = await JobModel.resolveIncoming(req.params.id, apply, req.user?.email || 'admin');
      if (!outcome) {
        ApiResponseView.notFound(res, 'No incoming update for this job.');
        return;
      }
      const kept = outcome.kept.length ? `; kept your edits in: ${outcome.kept.join(', ')}` : '';
      const message = !apply
        ? 'Update dismissed'
        : outcome.applied.length ? `Update applied, awaiting approval${kept}` : `Nothing applied${kept}`;
      ApiResponseView.success(res, JobView.renderDetail(outcome.job), undefined, message);
    } catch (error) {
      next(error);
    }
  }

  public static async deleteJob(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await JobService.deleteJob(id);

      if (!deleted) {
        ApiResponseView.notFound(
          res,
          `Cannot delete: Job with id '${id}' not found.`
        );
        return;
      }

      ApiResponseView.success(
        res,
        { id, deleted: true },
        undefined,
        'Job notification deleted successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}
