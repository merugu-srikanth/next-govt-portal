import { api } from './api';
import { JobNotification, ApiResponse } from '../types';

export interface JobFilterParams {
  query?: string;
  department?: string;
  qualification?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
}

export const jobService = {
  async getJobs(params: JobFilterParams = {}): Promise<ApiResponse<JobNotification[]>> {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.append('query', params.query);
    if (params.department) searchParams.append('department', params.department);
    if (params.qualification) searchParams.append('qualification', params.qualification);
    if (params.status) searchParams.append('status', params.status);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.sortBy) searchParams.append('sortBy', params.sortBy);

    const qs = searchParams.toString();
    const endpoint = `/admin/jobs${qs ? `?${qs}` : ''}`;
    return api.get<JobNotification[]>(endpoint);
  },

  async getJobById(id: string): Promise<ApiResponse<JobNotification>> {
    return api.get<JobNotification>(`/admin/jobs/${id}`);
  },

  async createJob(jobData: Partial<JobNotification>): Promise<ApiResponse<JobNotification>> {
    return api.post<JobNotification>('/admin/jobs', jobData);
  },

  async updateJob(id: string, updates: Partial<JobNotification>): Promise<ApiResponse<JobNotification>> {
    return api.put<JobNotification>(`/admin/jobs/${id}`, updates);
  },

  async deleteJob(id: string): Promise<ApiResponse<{ id: string; deleted: boolean }>> {
    return api.delete<{ id: string; deleted: boolean }>(`/admin/jobs/${id}`);
  }
};
