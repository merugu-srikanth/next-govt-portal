import { Request, Response, NextFunction } from 'express';
import { JobService } from '../services/job.service';
import { ApiResponseView } from '../views/api-response.view';
import { JobView } from '../views/job.view';
import { JobQueryFilters, JobStatus } from '../types/job.types';

export class JobController {
  /**
   * GET /api/v1/jobs
   * Retrieve list of jobs with filters, pagination, and sorting
   */
  public static async getAllJobs(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const filters: JobQueryFilters = {
        query: req.query.query as string | undefined,
        department: req.query.department as string | undefined,
        qualification: req.query.qualification as string | undefined,
        state: req.query.state as string | undefined,
        status: req.query.status as JobStatus | undefined,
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
        sortBy: req.query.sortBy as
          | 'latest'
          | 'closing-soon'
          | 'vacancies-desc'
          | 'popular'
          | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10
      };

      const { jobs, meta } = await JobService.getJobs(filters);
      const renderedJobs = JobView.renderList(jobs);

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

  /**
   * GET /api/v1/jobs/:slugOrId
   * Retrieve detailed information for a single job
   */
  public static async getJobBySlugOrId(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { slugOrId } = req.params;
      const job = await JobService.getJobBySlugOrId(slugOrId);

      if (!job) {
        ApiResponseView.notFound(
          res,
          `Recruitment notification with identifier '${slugOrId}' was not found.`
        );
        return;
      }

      const relatedJobs = await JobService.getRelatedJobs(job, 3);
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

  /**
   * GET /api/v1/jobs/taxonomies
   * Retrieve dynamic taxonomy counts
   */
  public static async getTaxonomies(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const taxonomies = await JobService.getTaxonomies();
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
   * POST /api/v1/jobs
   * Create a new job notification (Admin endpoint)
   */
  public static async createJob(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { title, organization, department, totalVacancies, lastDateToApply } =
        req.body;

      if (!title || !organization || !department || !totalVacancies || !lastDateToApply) {
        ApiResponseView.badRequest(
          res,
          'Missing required fields: title, organization, department, totalVacancies, lastDateToApply.'
        );
        return;
      }

      const createdJob = await JobService.createJob(req.body);
      ApiResponseView.created(
        res,
        JobView.renderDetail(createdJob),
        'Job notification created successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/jobs/:id
   * Update an existing job notification
   */
  public static async updateJob(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const updatedJob = await JobService.updateJob(id, req.body);

      if (!updatedJob) {
        ApiResponseView.notFound(
          res,
          `Cannot update: Job with id '${id}' not found.`
        );
        return;
      }

      ApiResponseView.success(
        res,
        JobView.renderDetail(updatedJob),
        undefined,
        'Job notification updated successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/jobs/:id
   * Delete a job notification
   */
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
