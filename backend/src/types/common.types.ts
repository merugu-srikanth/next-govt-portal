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

export interface ApprovalMetadata {
  approvalStatus: ApprovalStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: PaginationMeta;
  error?: ApiError;
  timestamp: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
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
  /** How the candidate wants alerts: 'push', 'email' and / or 'whatsapp'. */
  channels?: string[];
  /** Firebase push tokens of the candidate's browsers (newest first, max 3). */
  pushTokens?: string[];
  preferredStates?: string[];
  preferredQualifications?: string[];
  preferredDepartments?: string[];
  preferredOrgTypes?: string[];
  subscribedAt: string;
  isActive: boolean;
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

export interface SiteThemeColors {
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
}

export interface SiteBranding {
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
}

export interface SiteHeroSettings {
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
}

export interface SiteFooterSettings {
  disclaimerTitle: string;
  disclaimerText: string;
  brandDescription: string;
  copyrightText: string;
  hubLinks: NavLinkItem[];
  categoryLinks: NavLinkItem[];
  policyLinks: NavLinkItem[];
}

export interface SiteSeoSettings {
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
}

export interface SiteSettingsData {
  branding: SiteBranding;
  theme: SiteThemeColors;
  hero: SiteHeroSettings;
  headerNav: NavLinkItem[];
  leftSidebarLinks: NavLinkItem[];
  rightQuickLinks: NavLinkItem[];
  footer: SiteFooterSettings;
  seo: SiteSeoSettings;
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

export interface CmsHighlightCard {
  title: string;
  description: string;
  icon?: string;
  theme?: string;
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
  highlightCards?: CmsHighlightCard[];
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
