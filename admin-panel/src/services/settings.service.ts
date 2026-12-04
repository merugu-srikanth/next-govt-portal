import { api } from './api';
import { ApiResponse, SiteSettingsData, SiteSettingsState } from '../types';

export const settingsService = {
  async getSettings(): Promise<ApiResponse<SiteSettingsState>> {
    return api.get<SiteSettingsState>('/admin/settings');
  },

  async saveDraft(updates: Partial<SiteSettingsData>): Promise<ApiResponse<SiteSettingsState>> {
    return api.put<SiteSettingsState>('/admin/settings/draft', updates);
  },

  async approvePending(): Promise<ApiResponse<SiteSettingsState>> {
    return api.post<SiteSettingsState>('/admin/settings/approve', {});
  },

  async rejectPending(rejectionReason?: string): Promise<ApiResponse<SiteSettingsState>> {
    return api.post<SiteSettingsState>('/admin/settings/reject', { rejectionReason });
  },

  async discardDraft(): Promise<ApiResponse<SiteSettingsState>> {
    return api.post<SiteSettingsState>('/admin/settings/discard', {});
  },

  async uploadAsset(
    fileName: string,
    base64Data: string
  ): Promise<ApiResponse<{ relativeUrl: string; url: string }>> {
    return api.post<{ relativeUrl: string; url: string }>('/admin/upload', {
      fileName,
      base64Data
    });
  }
};
