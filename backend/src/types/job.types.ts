import { ApprovalStatus, SeoMetadata } from './common.types';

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

export type UpdateStatus = 'not_released' | 'released' | 'not_applicable';

/** An admit card, answer key, result or syllabus published by the recruiting body. */
export interface JobUpdate {
  status: UpdateStatus;
  /** Official download or announcement page. */
  url?: string;
  /** Release date (YYYY-MM-DD). */
  date?: string;
  note?: string;
}

export const UPDATE_KINDS = ['admitCard', 'answerKey', 'result', 'syllabus', 'interview'] as const;
export type UpdateKind = (typeof UPDATE_KINDS)[number];
export type JobUpdates = Partial<Record<UpdateKind, JobUpdate>>;

export interface JobMarketing {
  focusKeyword?: string;
  shareMessage?: string;
  utmCampaign?: string;
}

export interface PossibleDuplicate {
  id: string;
  title: string;
  approvalStatus: string;
  origin: string;
  reasons: string[];
}

/** One line of a job's scraping and review trail. */
export interface SourceEvent {
  at: string;
  event:
    | 'received' | 'source_update' | 'update_held' | 'duplicate_received'
    | 'edited' | 'approved' | 'rejected' | 'unpublished' | 'submitted'
    | 'update_applied' | 'update_dismissed';
  by?: string;
  source?: string;
  externalId?: string;
  sourceUrl?: string;
  fields?: string[];
}

export interface IngestMeta {
  externalId: string;
  source: string;
  sourceName: string;
  sourceUrl: string;
  evidence: Record<string, string>;
  issues: string[];
  hash: string;
  receivedAt: string;
  editedByAdmin?: boolean;
  /** An admin has approved, rejected or unpublished it: the source may no longer change it directly. */
  reviewed?: boolean;
  /** Fields an admin changed. Source updates never overwrite these. */
  adminEditedFields?: string[];
  /** What the source last sent, so only fields the source itself changed are offered as updates. */
  sourceData?: Partial<JobNotification>;
  /** Newer data from the source, waiting for an admin to apply or dismiss it. */
  incomingUpdate?: {
    receivedAt: string;
    changes: string[];
    data: Partial<JobNotification>;
    /** Changed fields that an admin has edited; applying the update leaves them alone. */
    conflicts?: string[];
    evidence?: Record<string, string>;
    sourceUrl?: string;
  };
}

export interface JobNotification {
  descriptionHtml?: string;
  noteHtml?: string;
  district?: string;
  jobLocation?: string;
  /** 6 digit PIN of the place of work, for the Google JobPosting address. */
  pinCode?: string;
  imageUrl?: string;
  marketing?: JobMarketing;
  origin?: 'manual' | 'bulk' | 'ai-scraper';
  ingest?: IngestMeta;
  sourceHistory?: SourceEvent[];
  /** Worked out when an admin reads the job; never stored. */
  possibleDuplicates?: PossibleDuplicate[];
  /** Real visitor opens (admin lists only; never stored). */
  pageViews?: { total: number; today: number; last7: number };
  /** The last approved version, shown publicly while newer edits await approval. */
  publishedSnapshot?: JobNotification;
  id: string;
  slug: string;
  /** Earlier addresses of this job (after a slug change). They redirect to the current slug. */
  previousSlugs?: string[];
  title: string;
  organization: string;
  orgAbbreviation?: string;
  orgType?: 'Central Govt' | 'State Govt' | 'PSU' | 'Banking' | 'Defence' | 'Autonomous' | string;
  logoText?: string;
  logoBg?: string;
  totalVacancies: number;
  postNames: string[];
  qualifications: JobQualification[];
  department: JobDepartment | string;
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
  /** Admit card, answer key, result and syllabus, each with its own status. */
  updates?: JobUpdates;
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
  seo?: SeoMetadata;
  approvalStatus?: ApprovalStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  /** When the job first went live on the website. Kept when later edits are re-approved. */
  firstPublishedAt?: string;
  /** Pending job that goes live by itself at this time (ISO), and who scheduled it. */
  scheduledAt?: string;
  scheduledBy?: string;
  /** The admin saw the duplicate warning and chose to publish anyway. */
  scheduledDespiteDuplicate?: boolean;
  /** Why the last scheduled publish did not happen; cleared by the next schedule or approval. */
  scheduleError?: string;
  rejectionReason?: string;
}

export interface JobQueryFilters {
  query?: string;
  department?: string;
  qualification?: string;
  state?: string;
  status?: JobStatus;
  approvalStatus?: ApprovalStatus | 'all';
  onlyApproved?: boolean;
  origin?: string;
  /** regular | internship | apprenticeship | walk-in */
  program?: string;
  isWalkIn?: boolean;
  minSalary?: number;
  maxSalary?: number;
  /** Only jobs whose admit card, answer key, result or syllabus is released or awaited. */
  update?: UpdateKind;
  /** Exact number of posts; 0 = not stated. */
  vacancies?: number;
  /** Admin only: done (SEO 100%) | todo (below 100%) | an exact score such as 80. */
  seo?: string;
  /** Only jobs first added on or after this IST day (YYYY-MM-DD). */
  addedSince?: string;
  /** Admin lists that do not show the look-alike warning skip that search. */
  skipLookalikes?: boolean;
  sortBy?: 'relevance' | 'latest' | 'recently-added' | 'closing-soon' | 'vacancies-desc' | 'popular' | 'popular-week' | 'popular-today';
  page?: number;
  limit?: number;
}
