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
  categoryWise?: Record<string, number>;
  vacancies: number;
  qualification: string;
  payScale: string;
}

export interface ImportantDate {
  event: string;
  date: string;
  isPassed?: boolean;
}

export interface AgeRelaxation {
  category: string;
  relaxation: string;
}

export interface FeeDetail {
  category: string;
  fee: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface JobNotification {
  descriptionHtml?: string;
  noteHtml?: string;
  district?: string;
  jobLocation?: string;
  pinCode?: string;
  officialWebsite?: string;
  updates?: JobUpdates;
  marketing?: { focusKeyword?: string; shareMessage?: string; utmCampaign?: string };
  id: string;
  slug: string;
  title: string;
  organization: string;
  orgAbbreviation: string;
  orgType: 'Central Govt' | 'State Govt' | 'PSU' | 'Banking' | 'Defence' | 'Autonomous';
  logoText: string;
  logoBg: string;
  totalVacancies: number;
  postNames: string[];
  qualifications: JobQualification[];
  department: JobDepartment;
  state: string[];
  status: JobStatus;
  notificationDate: string;
  lastDateToApply: string;
  examDate?: string;
  ageLimit: string;
  minAge: number;
  maxAge: number;
  applicationFee: string;
  salary: string;
  salaryNum?: number;
  selectionProcess: string[];
  overview: string;
  importantDates: ImportantDate[];
  vacancyDetails: VacancyBreakdown[];
  eligibilityCriteria: {
    education: string;
    nationality: string;
    physicalStandards?: string;
    experience?: string;
  };
  ageRelaxation: AgeRelaxation[];
  feeDetails: FeeDetail[];
  howToApply: string[];
  officialNotificationPdf: string;
  officialApplyUrl: string;
  faqs: FAQ[];
  isWalkIn?: boolean;
  isFeatured?: boolean;
  lastUpdated?: string;
  sourceAuthorityName: string;
  cadreTag?: string;
  applyStartDate?: string;
  isNew?: boolean;
  isOngoing?: boolean;
  emblemColor?: string;
}

export interface FilterState {
  search: string;
  department: string[];
  qualification: string[];
  state: string[];
  status: string[];
  quickFilter: string;
  feeFilter: 'all' | 'free' | 'under500';
  sortBy: 'closing-soon' | 'newest' | 'vacancies' | 'salary';
}

export type UpdateStatus = 'not_released' | 'released' | 'not_applicable';
export interface JobUpdate {
  status: UpdateStatus;
  url?: string;
  date?: string;
  note?: string;
}
export type UpdateKind = 'admitCard' | 'answerKey' | 'result' | 'syllabus' | 'interview';
export type JobUpdates = Partial<Record<UpdateKind, JobUpdate>>;
