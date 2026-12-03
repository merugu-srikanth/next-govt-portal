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
}

export interface StateQueryFilters {
  region?: IndianRegion;
  search?: string;
  isUnionTerritory?: boolean;
}
