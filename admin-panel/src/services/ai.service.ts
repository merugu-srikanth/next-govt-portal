import { api } from './api';

export type AiAction = 'humanize' | 'improve' | 'explain';
export type AiKind = 'text' | 'lines' | 'html';

export interface AiExplanation {
  summary: string;
  points: string[];
  meaning: string;
  unclear: string[];
  inconsistencies: string[];
}

export interface AiAssistResult {
  engine: string;
  original: string;
  revised?: string;
  explanation?: AiExplanation;
  warnings: string[];
  revisionId?: string;
}

export interface AiRevision {
  id: string;
  jobId: string;
  field: string;
  action: 'humanize' | 'improve' | 'restore';
  engine: string;
  original: string;
  revised: string;
  status: 'proposed' | 'applied' | 'rejected' | 'restored';
  by: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiStatus {
  configured: boolean;
  provider: string | null;
  model: string | null;
  humanizer: 'clever' | 'ai' | 'none';
  cleverHumanizerWidget: string | null;
  cleverDetectorWidget: string | null;
}

export const aiService = {
  status: () => api.get<AiStatus>('/admin/ai/status'),
  assist: (body: { action: AiAction; kind: AiKind; field: string; content: string; jobId: string }) =>
    api.post<AiAssistResult>('/admin/ai/assist', body),
  revisions: (jobId: string, field: string) =>
    api.get<AiRevision[]>(`/admin/ai/revisions?jobId=${encodeURIComponent(jobId)}&field=${encodeURIComponent(field)}`),
  record: (body: { jobId: string; field: string; kind: AiKind; original: string; revised: string }) =>
    api.post<AiRevision>('/admin/ai/revisions', body),
  setStatus: (id: string, status: 'applied' | 'rejected') => api.patch<AiRevision>(`/admin/ai/revisions/${id}`, { status }),
  restore: (id: string, version: 'original' | 'revised', current: string) =>
    api.post<AiRevision>(`/admin/ai/revisions/${id}/restore`, { version, current })
};
