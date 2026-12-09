import { api } from './api';
import { ApiResponse } from '../types';

export interface PageFeedback {
  id: string;
  pagePath: string;
  pageTitle: string;
  rating?: number;
  helpful?: 'yes' | 'no';
  message: string;
  name?: string;
  createdAt: string;
  status: 'new' | 'read';
}

export const feedbackService = {
  list(): Promise<ApiResponse<PageFeedback[]>> {
    return api.get<PageFeedback[]>('/admin/feedback');
  },
  setStatus(id: string, status: 'new' | 'read') {
    return api.patch<{ id: string }>(`/admin/feedback/${encodeURIComponent(id)}`, { status });
  },
  remove(id: string) {
    return api.delete<{ id: string }>(`/admin/feedback/${encodeURIComponent(id)}`);
  }
};
