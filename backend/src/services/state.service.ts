import { StateModel } from '../models/state.model';
import { JobModel } from '../models/job.model';
import { StateQueryFilters } from '../types/state.types';

export class StateService {
  public static async getStates(filters: StateQueryFilters = {}) {
    return await StateModel.find(filters);
  }

  public static async getStateBySlug(slug: string) {
    const state = await StateModel.findOne(slug);
    if (!state) return null;

    // Fetch live jobs matching this state
    const { jobs } = await JobModel.find({ state: state.name, limit: 50 });
    return { state, jobs };
  }

  public static async getStatistics() {
    return await StateModel.getStatistics();
  }
}
