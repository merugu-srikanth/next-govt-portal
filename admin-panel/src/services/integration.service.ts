import { api } from './api';
import { AutomationSettings, MarketingSettings, Masters } from '../types';

export const integrationService = {
  getAutomation: () => api.get<AutomationSettings>('/admin/automation'),
  createKey: (name: string) =>
    api.post<{ key: string; settings: AutomationSettings }>('/admin/automation/keys', { name }),
  revokeKey: (id: string) => api.delete<AutomationSettings>(`/admin/automation/keys/${id}`),

  getMarketing: () => api.get<MarketingSettings>('/admin/marketing'),
  saveMarketing: (settings: MarketingSettings) => api.put<MarketingSettings>('/admin/marketing', settings),

  getMasters: () => api.get<Masters>('/admin/masters'),
  saveMasters: (masters: Masters) => api.put<Masters>('/admin/masters', masters)
};
