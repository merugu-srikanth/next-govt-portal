import { api } from './api';
import { ApiResponse, ApprovalsQueueData, ApprovalStatus, CmsPageContent } from '../types';

export const cmsService = {
  async getPages(approvalStatus?: ApprovalStatus | 'all'): Promise<ApiResponse<CmsPageContent[]>> {
    const qs = approvalStatus ? `?approvalStatus=${approvalStatus}` : '';
    return api.get<CmsPageContent[]>(`/admin/pages${qs}`);
  },

  async getPage(slug: string): Promise<ApiResponse<CmsPageContent>> {
    return api.get<CmsPageContent>(`/admin/pages/${slug}`);
  },

  async savePageDraft(
    slug: string,
    payload: Partial<CmsPageContent>
  ): Promise<ApiResponse<CmsPageContent>> {
    return api.put<CmsPageContent>(`/admin/pages/${slug}`, payload);
  },

  async bulkCreatePages(
    pages: Array<Partial<CmsPageContent>>
  ): Promise<ApiResponse<{ count: number; pages: CmsPageContent[] }>> {
    return api.post<{ count: number; pages: CmsPageContent[] }>('/admin/pages/bulk', { pages });
  },

  async updateApproval(
    idOrSlug: string,
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<CmsPageContent>> {
    return api.patch<CmsPageContent>(`/admin/pages/${idOrSlug}/approval`, {
      approvalStatus,
      rejectionReason
    });
  },

  async bulkUpdateApproval(
    ids: string[],
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<{ updatedCount: number; approvalStatus: ApprovalStatus }>> {
    return api.post<{ updatedCount: number; approvalStatus: ApprovalStatus }>(
      '/admin/pages/bulk-approval',
      { ids, approvalStatus, rejectionReason }
    );
  },

  async deletePage(idOrSlug: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return api.delete<{ deleted: boolean }>(`/admin/pages/${idOrSlug}`);
  },

  async getApprovalsQueue(): Promise<ApiResponse<ApprovalsQueueData>> {
    return api.get<ApprovalsQueueData>('/admin/approvals');
  },

  async approveAllPending(): Promise<
    ApiResponse<{
      jobsApproved: number;
      statesApproved: number;
      pagesApproved: number;
      settingsApproved: boolean;
    }>
  > {
    return api.post('/admin/approvals/approve-all', {});
  }
};
