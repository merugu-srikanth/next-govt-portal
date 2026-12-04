import { api } from './api';
import { ApiResponse, ApprovalStatus, StateInfo } from '../types';

export const stateService = {
  async getStates(params?: {
    region?: string;
    search?: string;
    approvalStatus?: ApprovalStatus | 'all';
  }): Promise<ApiResponse<StateInfo[]>> {
    const sp = new URLSearchParams();
    if (params?.region) sp.append('region', params.region);
    if (params?.search) sp.append('search', params.search);
    if (params?.approvalStatus) sp.append('approvalStatus', params.approvalStatus);
    const qs = sp.toString();
    return api.get<StateInfo[]>(`/admin/states${qs ? `?${qs}` : ''}`);
  },

  async createState(data: Partial<StateInfo>): Promise<ApiResponse<StateInfo>> {
    return api.post<StateInfo>('/admin/states', data);
  },

  async bulkCreateStates(
    states: Array<Partial<StateInfo>>
  ): Promise<ApiResponse<{ count: number; states: StateInfo[] }>> {
    return api.post<{ count: number; states: StateInfo[] }>('/admin/states/bulk', { states });
  },

  async updateState(slug: string, updates: Partial<StateInfo>): Promise<ApiResponse<StateInfo>> {
    return api.put<StateInfo>(`/admin/states/${slug}`, updates);
  },

  async updateApproval(
    slug: string,
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<StateInfo>> {
    return api.patch<StateInfo>(`/admin/states/${slug}/approval`, {
      approvalStatus,
      rejectionReason
    });
  },

  async bulkUpdateApproval(
    slugs: string[],
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<{ updatedCount: number; approvalStatus: ApprovalStatus }>> {
    return api.post<{ updatedCount: number; approvalStatus: ApprovalStatus }>(
      '/admin/states/bulk-approval',
      { slugs, approvalStatus, rejectionReason }
    );
  },

  async deleteState(slug: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return api.delete<{ deleted: boolean }>(`/admin/states/${slug}`);
  }
};
