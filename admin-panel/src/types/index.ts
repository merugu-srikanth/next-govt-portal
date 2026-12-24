export type ApprovalStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
  disabled?: boolean;
  builtIn?: boolean;
}

export type JobStatus = 'Open' | 'Upcoming' | 'Closed';

export interface QualityReport {
  blocking: string[];
  warnings: string[];
  score: number;
}

export interface IngestMeta {
  externalId: string;
  source: string;
  sourceName: string;
  sourceUrl: string;
  evidence: Record<string, string>;
  issues: string[];
  receivedAt: string;
  incomingUpdate?: { receivedAt: string; changes: string[]; data: Record<string, unknown>; conflicts?: string[] };
}

export interface PossibleDuplicate {
  id: string;
  title: string;
  approvalStatus: string;
  origin: string;
  reasons: string[];
}

export interface SourceEvent {
  at: string;
  event: string;
  by?: string;
  source?: string;
  sourceUrl?: string;
  fields?: string[];
}

export interface Masters {
  departments: string[];
  qualifications: string[];
  orgTypes: string[];
}

export interface AutomationSettings {
  keys: Array<{ id: string; name: string; preview: string; createdAt: string; lastUsedAt?: string }>;
  logs: Array<{ at: string; source: string; received: number; created: number; updated: number; duplicates?: number; possibleDuplicates?: number; invalid?: number; skipped: number }>;
  envKeyConfigured: boolean;
}

export interface MarketingSettings {
  analytics: { ga4Id: string; gtmId: string; metaPixelId: string; clarityId: string };
  social: { whatsappChannel: string; telegramChannel: string; youtube: string; instagram: string; facebook: string; x: string; linkedin: string };
  announcement: { enabled: boolean; text: string; link: string; startDate: string; endDate: string };
  share: { enabled: boolean; utmCampaign: string; messageTemplate: string };
  ads: { enabled: boolean; clientId: string; jobTopSlot: string; jobMiddleSlot: string; jobBottomSlot: string };
}

export interface JobNotification {
  descriptionHtml?: string;
  noteHtml?: string;
  district?: string;
  jobLocation?: string;
  pinCode?: string;
  imageUrl?: string;
  officialWebsite?: string;
  updates?: JobUpdates;
  walkInVenue?: string;
  walkInInterviewDate?: string;
  importantDates?: Array<{ event: string; date: string }>;
  vacancyDetails?: Array<{ post: string; vacancies: number; qualification: string; payScale: string }>;
  eligibilityCriteria?: { education: string; nationality: string; physicalStandards?: string; experience?: string };
  ageRelaxation?: Array<{ category: string; relaxation: string }>;
  feeDetails?: Array<{ category: string; fee: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  marketing?: { focusKeyword?: string; shareMessage?: string; utmCampaign?: string };
  origin?: 'manual' | 'bulk' | 'ai-scraper';
  ingest?: IngestMeta;
  quality?: QualityReport;
  /** When the job first went live; its URL slug is locked from then on. */
  firstPublishedAt?: string;
  /** Pending job that goes live by itself at this time (ISO). */
  scheduledAt?: string;
  scheduleError?: string;
  /** Admin lists only: share of SEO rules that pass, and what is missing. */
  seoCheck?: { score: number; missing: string[] };
  /** Admin lists only: how many of summary / description / note were humanised. */
  humanised?: { done: number; total: number; pending: string[] };
  possibleDuplicates?: PossibleDuplicate[];
  /** Real visitor opens of the job page (admin lists only) */
  pageViews?: { total: number; today: number; last7: number };
  sourceHistory?: SourceEvent[];
  confirmDuplicate?: boolean;
  hasLiveVersion?: boolean;
  id: string;
  slug: string;
  title: string;
  organization: string;
  orgAbbreviation?: string;
  orgType?: string;
  logoText?: string;
  logoBg?: string;
  cadreTag?: string;
  department: string;
  state: string[];
  totalVacancies: number;
  qualifications: string[];
  postNames: string[];
  salary?: string;
  salaryDisplay?: string;
  salaryNum?: number;
  minAge?: number;
  maxAge?: number;
  ageLimit?: string;
  applicationFee?: string;
  notificationDate: string;
  applyStartDate?: string;
  lastDateToApply: string;
  examDate?: string;
  officialApplyUrl: string;
  officialNotificationPdf?: string;
  sourceAuthorityName?: string;
  status: JobStatus;
  isWalkIn?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  viewsCount?: number;
  selectionProcess?: string[];
  howToApply?: string[];
  links?: {
    apply: string;
    pdf?: string;
    portalDetails: string;
  };
  overview?: string;
  seo?: SeoMetadata;
  approvalStatus?: ApprovalStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface StateInfo {
  name: string;
  slug: string;
  capital: string;
  region: 'South' | 'North' | 'West' | 'East' | 'Central' | 'North-East' | 'UT';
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

export interface CmsSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface CmsFaq {
  question: string;
  answer: string;
}

export interface CmsPageContent {
  id: string;
  slug: string;
  title: string;
  pageType: 'home' | 'hub' | 'policy' | 'custom';
  eyebrow: string;
  mainHeading: string;
  subtitle?: string;
  quickAnswerTitle?: string;
  quickAnswer?: string;
  lastReviewed?: string;
  keywords?: string[];
  sections: CmsSection[];
  checklistTitle?: string;
  checklist?: string[];
  faqs: CmsFaq[];
  seo: SeoMetadata;
  isActive: boolean;
  approvalStatus: ApprovalStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  updatedAt?: string;
  publishedSnapshot?: Omit<CmsPageContent, 'publishedSnapshot'> | null;
}

export interface NavLinkItem {
  label: string;
  href: string;
  icon?: string;
  color?: string;
}

export interface HeroHotTag {
  label: string;
  href: string;
  colorTheme?: 'indigo' | 'emerald' | 'blue' | 'rose' | 'amber' | 'purple';
}

export interface SiteSettingsData {
  branding: {
    brandName: string;
    shortBrand: string;
    tagline: string;
    headerQuote: string;
    logoUrl: string;
    faviconUrl: string;
    ogImageUrl: string;
    supportEmail: string;
    editorialEmail: string;
    privacyEmail: string;
    editorialTeamName: string;
    editorialHours: string;
  };
  theme: {
    primaryNavy: string;
    primaryBlue: string;
    accentSaffron: string;
    accentGreen: string;
    pageBg: string;
    surfaceBg: string;
    headerBg: string;
    footerBg: string;
    textPrimary: string;
    tickerBgStart: string;
    tickerBgEnd: string;
  };
  hero: {
    quote: string;
    badgeText: string;
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    hotTags: HeroHotTag[];
    popularSearchKeywords: string[];
    sidebarPromoTitle: string;
    sidebarPromoSubtitle: string;
    sidebarPromoCta: string;
  };
  headerNav: NavLinkItem[];
  leftSidebarLinks: NavLinkItem[];
  rightQuickLinks: NavLinkItem[];
  footer: {
    disclaimerTitle: string;
    disclaimerText: string;
    brandDescription: string;
    copyrightText: string;
    hubLinks: NavLinkItem[];
    categoryLinks: NavLinkItem[];
    policyLinks: NavLinkItem[];
  };
  seo: {
    siteUrl: string;
    titleTemplate: string;
    defaultTitle: string;
    defaultDescription: string;
    defaultKeywords: string[];
    googleSiteVerification: string;
    adsenseClientId: string;
    adsTxtContent: string;
    robotsAllowAll: boolean;
    robotsDisallowPaths: string[];
  };
}

export interface SiteSettingsState {
  published: SiteSettingsData;
  pending: SiteSettingsData | null;
  approvalStatus: ApprovalStatus;
  updatedAt?: string;
  updatedBy?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
}

export interface ApprovalsQueueData {
  counts: {
    totalPending: number;
    jobs: number;
    states: number;
    pages: number;
    settings: number;
  };
  pending: {
    jobs: JobNotification[];
    states: StateInfo[];
    pages: CmsPageContent[];
    settings: SiteSettingsState | null;
  };
  rejected: {
    jobs: JobNotification[];
    states: StateInfo[];
    pages: CmsPageContent[];
    settings: SiteSettingsState | null;
  };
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
  name?: string;
  phone?: string;
  channels?: string[];
  preferredDepartments?: string[];
  preferredOrgTypes?: string[];
  preferredStates: string[];
  preferredQualifications: string[];
  subscribedAt: string;
  isActive: boolean;
}

export interface DashboardStats {
  summary: {
    totalJobs: number;
    approvedJobs?: number;
    pendingJobs?: number;
    draftJobs?: number;
    aiPending?: number;
    incomingUpdates?: number;
    expiredLive?: number;
    totalPendingApprovals?: number;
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

export type UpdateStatus = 'not_released' | 'released' | 'not_applicable';
export interface JobUpdate {
  status: UpdateStatus;
  url?: string;
  date?: string;
  note?: string;
}
export type UpdateKind = 'admitCard' | 'answerKey' | 'result' | 'syllabus' | 'interview';
export type JobUpdates = Partial<Record<UpdateKind, JobUpdate>>;
export const UPDATE_KINDS: { key: UpdateKind; label: string }[] = [
  { key: 'admitCard', label: 'Admit card / Hall ticket' },
  { key: 'answerKey', label: 'Answer key' },
  { key: 'result', label: 'Result' },
  { key: 'syllabus', label: 'Syllabus / Exam pattern' },
  { key: 'interview', label: 'Interview / DV schedule' }
];
