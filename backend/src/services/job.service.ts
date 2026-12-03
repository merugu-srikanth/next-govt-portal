import { JobModel } from '../models/job.model';
import { JobNotification, JobQueryFilters } from '../types/job.types';

export class JobService {
  /**
   * Get filtered and paginated jobs
   */
  public static async getJobs(filters: JobQueryFilters) {
    return await JobModel.find(filters);
  }

  /**
   * Get single job by slug or ID and increment views
   */
  public static async getJobBySlugOrId(slugOrId: string) {
    const job = await JobModel.findOne(slugOrId);
    if (job) {
      await JobModel.incrementViews(job.id);
    }
    return job;
  }

  /**
   * Get related jobs for a specific job
   */
  public static async getRelatedJobs(job: JobNotification, limit: number = 3) {
    const { jobs } = await JobModel.find({
      department: job.department,
      limit: limit + 1
    });
    return jobs.filter((j) => j.id !== job.id).slice(0, limit);
  }

  /**
   * Get taxonomy aggregations
   */
  public static async getTaxonomies() {
    return await JobModel.getTaxonomies();
  }

  /**
   * Create a new job notification
   */
  public static async createJob(
    data: Omit<JobNotification, 'id' | 'slug'> & { slug?: string }
  ) {
    return await JobModel.create(data);
  }

  /**
   * Update an existing job notification
   */
  public static async updateJob(id: string, updates: Partial<JobNotification>) {
    return await JobModel.update(id, updates);
  }

  /**
   * Delete a job notification
   */
  public static async deleteJob(id: string) {
    return await JobModel.delete(id);
  }
}
