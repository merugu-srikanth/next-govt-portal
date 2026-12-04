import { ApprovalStatus, SeoMetadata } from './common.types';

export type IndianRegion = 'South' | 'North' | 'West' | 'East' | 'Central' | 'North-East' | 'UT';

export interface StateInfo {
  name: string;
  slug: string;
  capital: string;
  region: IndianRegion;
  isUnionTerritory?: boolean;
  pscName: string;
  pscFullName: string;
  pscWebsite: string;
  activeJobsCount: number;
  totalVacancies: string;
  keyRecruitments: string[];
  color?: string;
  bgColor?: string;
  borderColor?: string;
  highlightBadge?: string;
  highlightColor?: string;
  description?: string;
  seo?: SeoMetadata;
  approvalStatus?: ApprovalStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface StateQueryFilters {
  region?: IndianRegion;
  search?: string;
  isUnionTerritory?: boolean;
  approvalStatus?: ApprovalStatus | 'all';
  onlyApproved?: boolean;
}
