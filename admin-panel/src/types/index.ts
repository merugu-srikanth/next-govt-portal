export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export type JobStatus = 'Open' | 'Upcoming' | 'Closed';

export interface JobNotification {
  id: string;
  slug: string;
  title: string;
  organization: string;
  department: string;
  state: string[];
  totalVacancies: number;
  qualifications: string[];
  postNames: string[];
  salaryDisplay?: string;
  notificationDate: string;
  lastDateToApply: string;
  officialApplyUrl: string;
  status: JobStatus;
  isWalkIn?: boolean;
  viewsCount?: number;
  links?: {
    apply: string;
    pdf?: string;
    portalDetails: string;
  };
  overview?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  isResolved: boolean;
}

export interface JobAlertSubscription {
  id: string;
  email: string;
  preferredStates: string[];
  preferredQualifications: string[];
  subscribedAt: string;
  isActive: boolean;
}

export interface DashboardStats {
  summary: {
    totalJobs: number;
    totalVacancies: number;
    openJobs: number;
    upcomingJobs: number;
    totalStates: number;
    totalInquiries: number;
    pendingInquiries: number;
    totalSubscribers: number;
  };
  recentJobs: JobNotification[];
  recentInquiries: ContactMessage[];
  departments: Array<{ name: string; slug: string; count: number }>;
  qualifications: Array<{ name: string; slug: string; count: number }>;
  system: {
    uptimeSeconds: number;
    nodeVersion: string;
    serverTime: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}
