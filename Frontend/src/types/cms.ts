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
}

export interface DynamicStateInfo {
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
}
