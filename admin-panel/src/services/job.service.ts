import { api } from './api';
import { JobNotification, ApiResponse, ApprovalStatus } from '../types';
import { confirmDialog } from '../components/Dialogs';
import type { JobReport } from '../types/report';

export interface JobFilterParams {
  query?: string;
  department?: string;
  qualification?: string;
  status?: string;
  approvalStatus?: ApprovalStatus | 'all';
  origin?: string;
  /** regular | internship | apprenticeship | walk-in */
  program?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  /** Every field of each job (used by the Excel download). */
  full?: boolean;
  /** Exact number of posts; 0 = not stated. */
  vacancies?: number;
  state?: string;
  /** today | yesterday | 7d | 30d | 90d: only jobs first added in that period. */
  added?: string;
  /** done (SEO 100%) | todo (below 100%) | an exact score such as 80. */
  seo?: string;
}

export const jobService = {
  /** Real counts and day-by-day numbers for the Jobs and Reports pages. */
  async getReport(params: { days?: number; department?: string; state?: string; origin?: string } = {}): Promise<ApiResponse<JobReport>> {
    const sp = new URLSearchParams();
    if (params.days) sp.append('days', String(params.days));
    if (params.department) sp.append('department', params.department);
    if (params.state) sp.append('state', params.state);
    if (params.origin) sp.append('origin', params.origin);
    return api.get<JobReport>(`/admin/jobs/report?${sp.toString()}`);
  },

  async getJobs(params: JobFilterParams = {}): Promise<ApiResponse<JobNotification[]>> {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.append('query', params.query);
    if (params.department) searchParams.append('department', params.department);
    if (params.qualification) searchParams.append('qualification', params.qualification);
    if (params.status) searchParams.append('status', params.status);
    if (params.approvalStatus) searchParams.append('approvalStatus', params.approvalStatus);
    if (params.origin) searchParams.append('origin', params.origin);
    if (params.program) searchParams.append('program', params.program);
    if (params.state) searchParams.append('state', params.state);
    if (params.added) searchParams.append('added', params.added);
    if (params.seo) searchParams.append('seo', params.seo);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params.full) searchParams.append('full', '1');
    if (params.vacancies !== undefined) searchParams.append('vacancies', String(params.vacancies));

    const qs = searchParams.toString();
    const endpoint = `/admin/jobs${qs ? `?${qs}` : ''}`;
    return api.get<JobNotification[]>(endpoint);
  },

  /** Every job on the website, with only the fields the Exam Updates page shows. */
  async getUpdateJobs(): Promise<ApiResponse<JobNotification[]>> {
    return api.get<JobNotification[]>('/admin/jobs/updates');
  },

  /** Every matching job. The API sends at most 500 at a time. */
  async getAllJobs(params: JobFilterParams = {}): Promise<ApiResponse<JobNotification[]>> {
    const first = await this.getJobs({ ...params, page: 1, limit: 500 });
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, (first.meta?.totalPages || 1) - 1) }, (_, i) => this.getJobs({ ...params, page: i + 2, limit: 500 }))
    );
    return { ...first, data: [first, ...rest].flatMap((r) => r.data) };
  },

  async getJobById(id: string): Promise<ApiResponse<JobNotification>> {
    return api.get<JobNotification>(`/admin/jobs/${id}`);
  },

  async createJob(jobData: Partial<JobNotification>): Promise<ApiResponse<JobNotification>> {
    return api.post<JobNotification>('/admin/jobs', jobData);
  },

  async bulkCreateJobs(
    jobs: Array<Partial<JobNotification>>
  ): Promise<ApiResponse<{ count: number; jobs: JobNotification[] }>> {
    return api.post<{ count: number; jobs: JobNotification[] }>('/admin/jobs/bulk', { jobs });
  },

  async updateJob(id: string, updates: Partial<JobNotification>): Promise<ApiResponse<JobNotification>> {
    return api.put<JobNotification>(`/admin/jobs/${id}`, updates);
  },

  async updateApproval(
    id: string,
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<JobNotification>> {
    const send = (confirmDuplicate: boolean) =>
      api.patch<JobNotification>(`/admin/jobs/${id}/approval`, { approvalStatus, rejectionReason, confirmDuplicate });
    try {
      return await send(false);
    } catch (error) {
      const { code, message } = error as Error & { code?: string };
      if (code !== 'POSSIBLE_DUPLICATE') throw error;
      const ok = await confirmDialog({
        title: 'Possible duplicate',
        message: `${message.replace(/^This looks like a duplicate of:\s*/i, 'It looks like: ')}\n\nPublish it anyway as a separate job?`,
        confirmText: 'Publish anyway',
        tone: 'warning'
      });
      if (!ok) {
        throw new Error('Not published: possible duplicate');
      }
      return send(true);
    }
  },

  async bulkUpdateApproval(
    ids: string[],
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<ApiResponse<{ updatedCount: number; approvalStatus: ApprovalStatus }>> {
    return api.post<{ updatedCount: number; approvalStatus: ApprovalStatus }>(
      '/admin/jobs/bulk-approval',
      { ids, approvalStatus, rejectionReason }
    );
  },

  async submit(id: string): Promise<ApiResponse<JobNotification>> {
    return api.post<JobNotification>(`/admin/jobs/${id}/submit`);
  },

  async resolveIncoming(id: string, apply: boolean): Promise<ApiResponse<JobNotification>> {
    return api.post<JobNotification>(`/admin/jobs/${id}/incoming`, { apply });
  },

  /** How many jobs have each number of posts, for the same filters (without the posts filter). */
  async getVacancyCounts(params: JobFilterParams = {}): Promise<ApiResponse<Array<{ vacancies: number; jobs: number }>>> {
    const sp = new URLSearchParams();
    if (params.query) sp.append('query', params.query);
    if (params.department) sp.append('department', params.department);
    if (params.status) sp.append('status', params.status);
    if (params.approvalStatus) sp.append('approvalStatus', params.approvalStatus);
    if (params.origin) sp.append('origin', params.origin);
    if (params.program) sp.append('program', params.program);
    if (params.state) sp.append('state', params.state);
    if (params.added) sp.append('added', params.added);
    if (params.seo) sp.append('seo', params.seo);
    return api.get<Array<{ vacancies: number; jobs: number }>>(`/admin/jobs/vacancy-counts?${sp.toString()}`);
  },

  /** How many jobs have each SEO score, for the same filters (without the SEO filter). */
  async getSeoCounts({ seo: _seo, ...params }: JobFilterParams = {}): Promise<ApiResponse<Array<{ score: number; jobs: number }>>> {
    const sp = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) if (value !== undefined && value !== '') sp.append(name, String(value));
    return api.get<Array<{ score: number; jobs: number }>>(`/admin/jobs/seo-counts?${sp.toString()}`);
  },

  /** Superadmin only: permanently deletes the given jobs. */
  async bulkDeleteJobs(ids: string[]): Promise<ApiResponse<{ count: number }>> {
    return api.post<{ count: number }>('/admin/jobs/bulk-delete', { ids });
  },

  async deleteJob(id: string): Promise<ApiResponse<{ id: string; deleted: boolean }>> {
    return api.delete<{ id: string; deleted: boolean }>(`/admin/jobs/${id}`);
  }
};
