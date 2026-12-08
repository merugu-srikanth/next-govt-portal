import { api } from './api';
import { ApiResponse } from '../types';

export interface AlertPreview {
  configured: boolean;
  subscribers: number;
  notFound: number;
  toSend: number;
  perJob: { jobId: string; title: string; matched: number; alreadySent: number; noDevice: number; toSend: number }[];
}

export interface AlertSendResult {
  sent: number;
  failed: number;
  removedDevices: number;
  remaining: number;
}

export const alertService = {
  preview(jobIds: string[]): Promise<ApiResponse<AlertPreview>> {
    return api.post<AlertPreview>('/admin/alerts/preview', { jobIds });
  },
  send(jobIds: string[]): Promise<ApiResponse<AlertSendResult>> {
    return api.post<AlertSendResult>('/admin/alerts/send', { jobIds });
  }
};
