import { JobModel } from '../models/job.model';
import { JobNotification, JobQueryFilters } from '../types/job.types';
import { ApprovalStatus } from '../types/common.types';

export class JobService {
  public static async getJobs(filters: JobQueryFilters) {
    return await JobModel.find(filters);
  }

  public static async getJobBySlugOrId(slugOrId: string, onlyApproved = false) {
    const job = await JobModel.findOne(slugOrId, onlyApproved);
    if (job && onlyApproved) {
      await JobModel.incrementViews(job.id);
    }
    return job;
  }

  public static async getRelatedJobs(
    job: JobNotification,
    limit: number = 3,
    onlyApproved = true
  ) {
    const { jobs } = await JobModel.find({
      department: job.department,
      onlyApproved,
      limit: limit + 1
    });
    return jobs.filter((j) => j.id !== job.id).slice(0, limit);
  }

  public static async getTaxonomies(onlyApproved = true) {
    return await JobModel.getTaxonomies(onlyApproved);
  }

  public static async createJob(
    data: Partial<JobNotification>,
    submittedBy = 'admin',
    status: 'draft' | 'pending' = 'pending'
  ) {
    return await JobModel.create(data, submittedBy, status);
  }

  public static async bulkCreateJobs(
    items: Array<Partial<JobNotification>>,
    submittedBy = 'admin'
  ) {
    return await JobModel.createMany(items, submittedBy);
  }

  public static async updateJob(
    id: string,
    updates: Partial<JobNotification>,
    submittedBy = 'admin',
    asDraft = false
  ) {
    return await JobModel.update(id, updates, submittedBy, asDraft);
  }

  public static async setApproval(
    id: string,
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string,
    confirmDuplicate = false
  ) {
    return await JobModel.setApproval(id, status, adminEmail, rejectionReason, confirmDuplicate);
  }

  public static async bulkSetApproval(
    ids: string[],
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ) {
    return await JobModel.bulkSetApproval(ids, status, adminEmail, rejectionReason);
  }

  public static async deleteJob(id: string) {
    return await JobModel.delete(id);
  }
}
