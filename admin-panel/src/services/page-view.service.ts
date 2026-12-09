import { api } from './api';
import { ApiResponse } from '../types';

export interface PageViewStats {
  path: string;
  title: string;
  today: number;
  yesterday: number;
  last7: number;
  last30: number;
  total: number;
  uniqueToday: number;
  unique7: number;
  unique30: number;
  uniqueTotal: number;
  firstSeen: string;
  lastSeen: string;
}

export interface PageViewReport {
  site: PageViewStats | null;
  daily: { date: string; views: number; visitors: number }[];
  pages: PageViewStats[];
}

export const pageViewService = {
  report(): Promise<ApiResponse<PageViewReport>> {
    return api.get<PageViewReport>('/admin/page-views');
  }
};
