import { api } from './api';
import { JobAlertSubscription, ApiResponse } from '../types';

export const subscriptionService = {
  async getSubscribers(): Promise<ApiResponse<JobAlertSubscription[]>> {
    return api.get<JobAlertSubscription[]>('/admin/subscriptions');
  }
};
