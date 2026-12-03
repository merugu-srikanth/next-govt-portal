import { api } from './api';
import { DashboardStats, ApiResponse } from '../types';

export const dashboardService = {
  async getStats(): Promise<ApiResponse<DashboardStats>> {
    return api.get<DashboardStats>('/admin/dashboard');
  }
};
