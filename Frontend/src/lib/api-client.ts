import { JobNotification } from '@/types/job';
import { CmsPageContent, DynamicStateInfo, SeoMetadata, SiteSettingsData } from '@/types/cms';
import { SITE_CONFIG } from './site-config';
import { DEFAULT_MARKETING, MarketingSettings } from '@/types/marketing';

export interface PublicJobNotification extends JobNotification {
  seo?: SeoMetadata;
  /** When the live version was approved (changes when an edit is re-approved). */
  approvedAt?: string;
  /** When the job first went live on this website. */
  publishedAt?: string;
}

export const DEFAULT_PUBLIC_SETTINGS: SiteSettingsData = {
  branding: {
    brandName: SITE_CONFIG.brandName,
    shortBrand: SITE_CONFIG.shortBrand,
    tagline: SITE_CONFIG.tagline,
    headerQuote: 'Small Steps Today, Big Success Tomorrow',
    logoUrl: '',
    faviconUrl: '/favicon.ico',
    ogImageUrl: SITE_CONFIG.defaultOgImage,
    supportEmail: SITE_CONFIG.supportEmail,
    editorialEmail: SITE_CONFIG.editorialEmail,
    privacyEmail: SITE_CONFIG.privacyEmail,
    editorialTeamName: SITE_CONFIG.editorialTeamName,
    editorialHours: 'Mon–Sat (10 AM – 6 PM IST)'
  },
  theme: {
    primaryNavy: '#0b2545',
    primaryBlue: '#1d4ed8',
    accentSaffron: '#f97316',
    accentGreen: '#15803d',
    pageBg: '#f4f7fb',
    surfaceBg: '#ffffff',
    headerBg: '#ffffff',
    footerBg: '#0f172a',
    textPrimary: '#0f172a',
    tickerBgStart: '#0b2545',
    tickerBgEnd: '#1d4ed8'
  },
  hero: {
    quote: 'Sarkari Naukri Se Secure Bhavishya',
    badgeText: 'Source-Verified Official Notifications',
    titlePrefix: 'Your Dream Government Job',
    titleHighlight: 'Starts with Clear Information',
    subtitle:
      'Explore Central and State Government notifications, eligibility checklists, salary breakdowns, and direct official links across all 28 States & 8 Union Territories.',
    hotTags: [
      { label: 'SSC CGL', href: '/jobs-by-department/ssc', colorTheme: 'indigo' },
      { label: 'RRB Railways', href: '/jobs-by-department/railway', colorTheme: 'emerald' },
      { label: 'Banking (SBI/IBPS)', href: '/jobs-by-department/bank', colorTheme: 'blue' },
      { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', colorTheme: 'rose' }
    ],
    popularSearchKeywords: ['TS Police', 'SSC CGL', 'RRB', 'UPSC', 'SBI PO', '10th Pass'],
    sidebarPromoTitle: 'Prepare Today',
    sidebarPromoSubtitle: 'For a Better Tomorrow',
    sidebarPromoCta: 'Explore Active Jobs'
  },
  headerNav: [
    { label: 'Home', href: '/', icon: 'Home' },
    { label: 'All Jobs', href: '/govt-jobs', icon: 'Briefcase' },
    { label: 'State Jobs', href: '/jobs-by-state', icon: 'Building' },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: 'Building2' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'Briefcase' }
  ],
  leftSidebarLinks: [
    { label: 'Home', href: '/', icon: 'Home' },
    { label: 'All Jobs', href: '/govt-jobs', icon: 'Briefcase' },
    { label: 'State Wise Jobs', href: '/jobs-by-state', icon: 'MapPin' },
    { label: 'Central Government', href: '/jobs-by-department', icon: 'Building2' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'Briefcase' },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: 'Train' },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: 'Landmark' },
    { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', icon: 'ShieldCheck' }
  ],
  rightQuickLinks: [
    { label: 'All Jobs', href: '/govt-jobs', icon: 'FileText', color: 'text-rose-600 bg-rose-50' },
    { label: 'State Jobs', href: '/jobs-by-state', icon: 'Building', color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: 'Building2', color: 'text-purple-600 bg-purple-50' },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: 'Train', color: 'text-blue-600 bg-blue-50' },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: 'Landmark', color: 'text-amber-600 bg-amber-50' },
    { label: 'Police Jobs', href: '/jobs-by-department/defencepolice', icon: 'ShieldCheck', color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'CheckCircle', color: 'text-pink-600 bg-pink-50' },
    { label: '10th Pass Jobs', href: '/jobs-by-qualification/10th-pass', icon: 'Globe', color: 'text-sky-600 bg-sky-50' },
    { label: 'Graduate Jobs', href: '/jobs-by-qualification/graduate', icon: 'CheckCircle', color: 'text-emerald-600 bg-emerald-50' }
  ],
  footer: {
    disclaimerTitle: 'Independent Educational Portal — Non-Government Affiliation Disclaimer',
    disclaimerText:
      'is an independent educational career-information platform built to organize publicly released Central and State government recruitment notices, syllabus outlines, and exam dates. This portal is NOT affiliated with, authorized by, or an official agency of the Government of India, UPSC, SSC, RRB, IBPS, State PSCs, or any ministry. Always verify critical eligibility rules, fees, and deadlines directly on the official recruiting website before applying.',
    brandDescription:
      'Student-first Indian government job discovery and exam preparation guides. Clear eligibility tables, direct official notification PDFs, and state-wise career roadmaps across India.',
    copyrightText: 'Built for Indian aspirants. All Rights Reserved.',
    hubLinks: [
      { label: 'Latest Govt Jobs 2026', href: '/govt-jobs' },
      { label: 'State-Wise Recruitments', href: '/jobs-by-state' },
      { label: 'Central Department Jobs', href: '/jobs-by-department' },
      { label: 'Graduate Career Opportunities', href: '/jobs-by-qualification/graduate' },
      { label: 'Walk-in Interviews & Apprenticeships', href: '/walk-in-jobs' }
    ],
    categoryLinks: [
      { label: 'Railway Recruitment (RRB / RPF)', href: '/jobs-by-department/railway' },
      { label: 'Banking Jobs (SBI, IBPS, RBI)', href: '/jobs-by-department/bank' },
      { label: 'UPSC Civil Services & Defence', href: '/jobs-by-department/upsc' },
      { label: 'SSC CGL, CHSL, GD & MTS', href: '/jobs-by-department/ssc' },
      { label: '10th Pass Govt Jobs', href: '/jobs-by-qualification/10th-pass' },
      { label: '12th / Intermediate Jobs', href: '/jobs-by-qualification/12th102' }
    ],
    policyLinks: [
      { label: 'About the Portal', href: '/about' },
      { label: 'Editorial & Fact-Check Policy', href: '/editorial-policy' },
      { label: 'Legal Disclaimer & Non-Affiliation', href: '/disclaimer' },
      { label: 'Privacy & Cookie Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-and-conditions' },
      { label: 'Contact & Corrections Desk', href: '/contact' },
      { label: 'XML Sitemap', href: '/sitemap.xml' }
    ]
  },
  seo: {
    siteUrl: SITE_CONFIG.siteUrl,
    titleTemplate: `%s | ${SITE_CONFIG.brandName}`,
    defaultTitle: `${SITE_CONFIG.brandName} – Verified Govt Jobs, Exam Dates & Career Guides 2026`,
    defaultDescription:
      'Discover verified Central and State Government job notifications across SSC, UPSC, Railways, Banking, Police, and State PSCs with clear eligibility, salary, syllabus, and official apply links.',
    defaultKeywords: ['sarkari jobs 2026', 'latest government jobs india', 'state psc notifications'],
    googleSiteVerification: '',
    adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
    adsTxtContent: '',
    robotsAllowAll: true,
    robotsDisallowPaths: ['/api/', '/_next/', '/search', '/login']
  }
};

function getApiBase(): string {
  return (process.env.INTERNAL_API_URL || SITE_CONFIG.apiUrl || 'http://localhost:5000').replace(
    /\/+$/,
    ''
  );
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getApiBase()}${path}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildAbsoluteUrl(siteUrl: string, path: string = '/'): string {
  const base = (siteUrl || SITE_CONFIG.siteUrl).replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (cleanPath === '/') return `${base}/`;
  return `${base}${cleanPath.replace(/\/+$/, '')}`;
}

export async function fetchPublicSettings(): Promise<SiteSettingsData> {
  const data = await fetchJson<SiteSettingsData>('/public/settings');
  if (!data) return DEFAULT_PUBLIC_SETTINGS;
  return {
    branding: { ...DEFAULT_PUBLIC_SETTINGS.branding, ...data.branding },
    theme: { ...DEFAULT_PUBLIC_SETTINGS.theme, ...data.theme },
    hero: { ...DEFAULT_PUBLIC_SETTINGS.hero, ...data.hero },
    headerNav: data.headerNav?.length ? data.headerNav : DEFAULT_PUBLIC_SETTINGS.headerNav,
    leftSidebarLinks: data.leftSidebarLinks?.length
      ? data.leftSidebarLinks
      : DEFAULT_PUBLIC_SETTINGS.leftSidebarLinks,
    rightQuickLinks: data.rightQuickLinks?.length
      ? data.rightQuickLinks
      : DEFAULT_PUBLIC_SETTINGS.rightQuickLinks,
    footer: { ...DEFAULT_PUBLIC_SETTINGS.footer, ...data.footer },
    seo: { ...DEFAULT_PUBLIC_SETTINGS.seo, ...data.seo }
  };
}

/** Every published job: category pages and the sitemap must see the same full list. */
export const ALL_JOBS_LIMIT = 1000;

/** A "jobs by post" page is indexed and listed only when it groups at least this many jobs. */
export const MIN_JOBS_FOR_POST_PAGE = 2;

export async function fetchPublicJobs(params?: {
  query?: string;
  department?: string;
  qualification?: string;
  state?: string;
  status?: string;
  isWalkIn?: boolean;
  update?: 'admitCard' | 'answerKey' | 'result' | 'syllabus' | 'interview';
  limit?: number;
  /** Fail the page (500, Google retries later) instead of showing an empty list when the API is down. */
  required?: boolean;
}): Promise<PublicJobNotification[]> {
  const sp = new URLSearchParams();
  if (params?.query) sp.set('query', params.query);
  if (params?.department) sp.set('department', params.department);
  if (params?.qualification) sp.set('qualification', params.qualification);
  if (params?.state) sp.set('state', params.state);
  if (params?.status) sp.set('status', params.status);
  if (params?.isWalkIn !== undefined) sp.set('isWalkIn', String(params.isWalkIn));
  if (params?.update) sp.set('update', params.update);
  sp.set('limit', String(params?.limit || ALL_JOBS_LIMIT));

  const data = await fetchJson<PublicJobNotification[]>(`/public/jobs?${sp.toString()}`);
  // An API outage must not look like "no jobs": that would noindex or 404 real pages.
  if (!data && params?.required) throw new Error('Job service is temporarily unavailable');
  return (data || []).map(slimJob);
}

/** Published-job counts by department, qualification, state and program (walk-in, internships, apprenticeships). */
export async function fetchPublicTaxonomies(): Promise<import('@/lib/footer-categories').PublicTaxonomies | null> {
  return fetchJson('/public/jobs/taxonomies');
}

/** Jobs most opened this week (empty until there is enough traffic). */
export async function fetchTrendingJobs(limit = 6): Promise<PublicJobNotification[]> {
  const data = await fetchJson<PublicJobNotification[]>(`/public/jobs/trending?limit=${limit}`);
  return (data || []).map(slimJob);
}

/**
 * Lists only show cards, so drop the long detail fields (tables, FAQs, HTML) before they are
 * sent to the browser. Keeps list pages light; the job page fetches the full record.
 */
/** Fields only the job page shows; list cards never read them, so they are not sent with lists. */
const DETAIL_ONLY_FIELDS = [
  'links',
  'seo',
  'overview',
  'importantDates',
  'vacancyDetails',
  'ageRelaxation',
  'feeDetails',
  'howToApply',
  'faqs',
  'selectionProcess',
  'eligibilityCriteria',
  'descriptionHtml',
  'noteHtml',
  'marketing',
  'salaryDisplay',
  'applicationFee',
  'officialWebsite',
  'imageUrl',
  'viewsCount',
  'approvalStatus',
  'sourceAuthorityName',
  'walkInInterviewDate',
  'logoBg',
  'emblemColor',
  'jobLocation'
] as const;

function slimJob(full: PublicJobNotification): PublicJobNotification {
  const job: Record<string, unknown> = { ...full };
  const noIndex = (full as { seo?: { noIndex?: boolean } }).seo?.noIndex;
  for (const field of DETAIL_ONLY_FIELDS) delete job[field];
  for (const [k, v] of Object.entries(job)) {
    if (v === undefined || v === null) delete job[k];
  }
  if (noIndex) job.seo = { noIndex: true };
  return job as unknown as PublicJobNotification;
}

export async function fetchPublicJobBySlug(
  slug: string
): Promise<{ job: PublicJobNotification; relatedJobs: PublicJobNotification[] } | null> {
  const normalized = slug.toLowerCase().trim().replace(/\/$/, '');
  const res = await fetch(`${getApiBase()}/public/jobs/${encodeURIComponent(normalized)}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  });
  if (res.status === 404) return null;
  // A server error must not look like a deleted page to search engines
  if (!res.ok) throw new Error('Job service is temporarily unavailable');
  const json = await res.json();
  const detail = json.data as PublicJobNotification & { relatedJobs?: PublicJobNotification[] };
  const { relatedJobs, ...job } = detail;
  return { job, relatedJobs: (relatedJobs || []).map(slimJob) };
}

export async function fetchPublicStates(): Promise<DynamicStateInfo[]> {
  const data = await fetchJson<DynamicStateInfo[]>('/public/states');
  return data || [];
}

export async function fetchPublicStateBySlug(
  slug: string
): Promise<{ state: DynamicStateInfo; jobs: PublicJobNotification[] } | null> {
  const res = await fetch(`${getApiBase()}/public/states/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('State service is temporarily unavailable');
  const json = await res.json();
  return {
    state: json.data as DynamicStateInfo,
    jobs: (json.data.jobs || []) as PublicJobNotification[]
  };
}

export async function fetchPublicMarketing(): Promise<MarketingSettings> {
  const data = await fetchJson<MarketingSettings>('/public/marketing');
  return data || DEFAULT_MARKETING;
}

export async function fetchPublicPages(): Promise<CmsPageContent[]> {
  const data = await fetchJson<CmsPageContent[]>('/public/pages');
  return data || [];
}

export async function fetchPublicPageBySlug(slug: string): Promise<CmsPageContent | null> {
  return await fetchJson<CmsPageContent>(`/public/pages/${encodeURIComponent(slug)}`);
}

export function computeTaxonomies(jobs: PublicJobNotification[]) {
  const departmentsMap = new Map<string, number>();
  const qualificationsMap = new Map<string, number>();
  const statesMap = new Map<string, number>();
  const postsMap = new Map<string, number>();
  const statusesMap = new Map<string, number>();

  jobs.forEach((job) => {
    departmentsMap.set(job.department, (departmentsMap.get(job.department) || 0) + 1);
    (job.qualifications || []).forEach((q) => {
      qualificationsMap.set(q, (qualificationsMap.get(q) || 0) + 1);
    });
    (job.state || []).forEach((s) => {
      statesMap.set(s, (statesMap.get(s) || 0) + 1);
    });
    (job.postNames || []).forEach((p) => {
      postsMap.set(p, (postsMap.get(p) || 0) + 1);
    });
    statusesMap.set(job.status, (statusesMap.get(job.status) || 0) + 1);
  });

  return {
    departments: Array.from(departmentsMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    qualifications: Array.from(qualificationsMap.entries()).map(([name, count]) => ({
      name,
      slug: qualificationSlug(name),
      count
    })),
    states: Array.from(statesMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    posts: Array.from(postsMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    statuses: Array.from(statusesMap.entries()).map(([name, count]) => ({
      name,
      count
    }))
  };
}

export function filterByDepartment(jobs: PublicJobNotification[], deptSlug: string) {
  const norm = deptSlug.toLowerCase().trim();
  const matched = jobs.filter((j) => slugify(j.department) === norm);
  const name = matched.length > 0 ? matched[0].department : norm.replace(/-/g, ' ').toUpperCase();
  return { name, jobs: matched };
}

/** Clean address for a qualification: "12th/10+2" → "12th-pass" (not "12th102"). */
export function qualificationSlug(q: string): string {
  const base = slugify(q.replace(/\s*\/?\s*10\s*\+\s*2\s*/gi, ' ').replace(/\s+/g, ' ').trim());
  return /^(10th|12th|8th)$/.test(base) ? `${base}-pass` : base || slugify(q);
}

export function filterByQualification(jobs: PublicJobNotification[], qualSlug: string) {
  const norm = qualSlug.toLowerCase().trim();
  const matched = jobs.filter((j) => (j.qualifications || []).some((q) => qualificationSlug(q) === norm));
  let name = norm.replace(/-/g, ' ');
  if (matched.length > 0) {
    const found = matched[0].qualifications.find((q) => qualificationSlug(q) === norm);
    if (found) name = found;
  }
  return { name, jobs: matched };
}

export function filterByPost(jobs: PublicJobNotification[], postSlug: string) {
  const norm = postSlug.toLowerCase().trim();
  const matched = jobs.filter((j) => (j.postNames || []).some((p) => slugify(p) === norm));
  let name = norm.replace(/-/g, ' ');
  if (matched.length > 0) {
    const found = matched[0].postNames.find((p) => slugify(p) === norm);
    if (found) name = found;
  }
  return { name, jobs: matched };
}

export function filterByState(jobs: PublicJobNotification[], stateSlug: string) {
  const norm = stateSlug.toLowerCase().trim();
  const matched = jobs.filter((j) => (j.state || []).some((s) => slugify(s) === norm));
  let name = norm.replace(/-/g, ' ');
  if (matched.length > 0) {
    const found = matched[0].state.find((s) => slugify(s) === norm);
    if (found) name = found;
  }
  return { name, jobs: matched };
}
