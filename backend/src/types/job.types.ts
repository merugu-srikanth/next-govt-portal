export type JobStatus = 'Open' | 'Upcoming' | 'Closed';

export type JobDepartment =
  | 'Bank'
  | 'UPSC'
  | 'SSC'
  | 'Railway'
  | 'Defence/Police'
  | 'PSU'
  | 'State PSC'
  | 'Judicial'
  | 'Post Office'
  | 'Teaching'
  | 'Medical';

export type JobQualification =
  | '10th Pass'
  | '12th/10+2'
  | 'ITI'
  | 'Diploma'
  | 'Graduate'
  | 'Post-Graduate'
  | 'B.Tech/BE'
  | 'LLB'
  | 'BCA/MCA'
  | 'Medical/MBBS';

export interface VacancyBreakdown {
  post: string;
  vacancies: number;
  qualification: string;
  payScale: string;
}

export interface EligibilityCriteria {
  education: string;
  nationality: string;
  physicalStandards?: string;
  experience?: string;
}

export interface AgeRelaxation {
  category: string;
  relaxation: string;
}

export interface CategoryFee {
  category: string;
  fee: string;
}

export interface TimelineEvent {
  event: string;
  date: string;
  isPassed: boolean;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface JobNotification {
  id: string;
  slug: string;
  title: string;
  organization: string;
  orgAbbreviation?: string;
  orgType?: 'Central Govt' | 'State Govt' | 'PSU' | 'Banking' | 'Defence' | 'Autonomous' | string;
  logoText?: string;
  logoBg?: string;
  totalVacancies: number;
  postNames: string[];
  qualifications: JobQualification[];
  department: JobDepartment;
  state: string[];
  status: JobStatus;
  notificationDate: string;
  lastDateToApply: string;
  examDate?: string;
  ageLimit?: string;
  minAge: number;
  maxAge: number;
  applicationFee?: string;
  salary?: string;
  salaryDisplay?: string;
  salaryNum?: number;
  minSalary?: number;
  maxSalary?: number;
  selectionProcess: string[];
  overview: string;
  importantDates: TimelineEvent[];
  vacancyDetails: VacancyBreakdown[];
  eligibilityCriteria: EligibilityCriteria;
  ageRelaxation: AgeRelaxation[];
  feeDetails: CategoryFee[];
  howToApply: string[];
  officialNotificationPdf?: string;
  notificationPdfUrl?: string;
  officialApplyUrl: string;
  officialWebsite?: string;
  faqs: FAQItem[];
  isWalkIn?: boolean;
  isFeatured?: boolean;
  walkInVenue?: string;
  walkInInterviewDate?: string;
  lastUpdated?: string;
  sourceAuthorityName?: string;
  cadreTag?: string;
  applyStartDate?: string;
  isNew?: boolean;
  isOngoing?: boolean;
  emblemColor?: string;
  viewsCount?: number;
}

export interface JobQueryFilters {
  query?: string;
  department?: string;
  qualification?: string;
  state?: string;
  status?: JobStatus;
  isWalkIn?: boolean;
  minSalary?: number;
  maxSalary?: number;
  sortBy?: 'latest' | 'closing-soon' | 'vacancies-desc' | 'popular';
  page?: number;
  limit?: number;
}
