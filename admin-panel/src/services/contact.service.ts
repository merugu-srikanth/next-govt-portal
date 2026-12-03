import { api } from './api';
import { ContactMessage, ApiResponse } from '../types';

export const contactService = {
  async getInquiries(): Promise<ApiResponse<ContactMessage[]>> {
    return api.get<ContactMessage[]>('/admin/contact');
  },

  async resolveInquiry(id: string): Promise<ApiResponse<{ id: string; isResolved: boolean }>> {
    return api.patch<{ id: string; isResolved: boolean }>(`/admin/contact/${id}/resolve`);
  }
};
