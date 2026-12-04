import { StateModel } from '../models/state.model';
import { JobModel } from '../models/job.model';
import { StateInfo, StateQueryFilters } from '../types/state.types';
import { ApprovalStatus } from '../types/common.types';

export class StateService {
  public static async getStates(filters: StateQueryFilters = {}) {
    return await StateModel.find(filters);
  }

  public static async getStateBySlug(slug: string, onlyApproved = true) {
    const state = await StateModel.findOne(slug, onlyApproved);
    if (!state) return null;

    const { jobs } = await JobModel.find({
      state: state.name,
      onlyApproved,
      limit: 100
    });
    return { state, jobs };
  }

  public static async createState(data: Partial<StateInfo>, submittedBy = 'admin') {
    return await StateModel.create(data, submittedBy);
  }

  public static async bulkCreateStates(
    items: Array<Partial<StateInfo>>,
    submittedBy = 'admin'
  ) {
    return await StateModel.createMany(items, submittedBy);
  }

  public static async updateState(
    slug: string,
    updates: Partial<StateInfo>,
    submittedBy = 'admin'
  ) {
    return await StateModel.update(slug, updates, submittedBy);
  }

  public static async setApproval(
    slug: string,
    status: ApprovalStatus,
    adminEmail: string,
    reason?: string
  ) {
    return await StateModel.setApproval(slug, status, adminEmail, reason);
  }

  public static async bulkSetApproval(
    slugs: string[],
    status: ApprovalStatus,
    adminEmail: string,
    reason?: string
  ) {
    return await StateModel.bulkSetApproval(slugs, status, adminEmail, reason);
  }

  public static async deleteState(slug: string) {
    return await StateModel.delete(slug);
  }

  public static async getStatistics(onlyApproved = true) {
    return await StateModel.getStatistics(onlyApproved);
  }
}
