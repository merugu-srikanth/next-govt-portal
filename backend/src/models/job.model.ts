import { searchJobs } from '../utils/job-search';
import { IngestMeta, JobNotification, JobQueryFilters, JobUpdates, PossibleDuplicate, SourceEvent, UPDATE_KINDS, UpdateStatus } from '../types/job.types';
import { compareJobs, duplicateKeys, findPossibleDuplicates, normUrl, storedKeys } from '../services/duplicate.service';
import { AutomationModel } from './automation.model';
import { cleanHtml, cleanText, cleanUrl } from '../utils/sanitize';
import { isPastDate, toIsoDate, todayIST } from '../utils/dates';
import { checkQuality } from '../services/job-quality.service';
import { ApprovalStatus, PaginationMeta, SeoMetadata } from '../types/common.types';
import { SEED_JOBS } from '../data/seed-jobs';
import { JobViews, PageViewModel } from './page-view.model';

/** Page views of a job, counting its earlier addresses too. */
function viewsOf(j: JobNotification, map: Map<string, JobViews>): JobViews {
  const out = { total: 0, today: 0, last7: 0 };
  for (const slug of [j.slug, ...(j.previousSlugs || [])]) {
    const v = map.get(String(slug || '').toLowerCase());
    if (!v) continue;
    out.total += v.total;
    out.today += v.today;
    out.last7 += v.last7;
  }
  return out;
}
import { JsonStore } from '../utils/json-store';
import { canonicalStates, stateKey } from '../utils/states';
import { matchesSeo } from '../services/job-review.service';
import { inProgram, isApprenticeship, isInternship, JOB_PROGRAMS, JobProgram } from '../utils/job-programs';
import { addedAt, istDay } from '../utils/job-dates';

const JOBS_FILE = 'jobs.json';

/** Fields only the server may set; never accepted from a request body. */
const SERVER_FIELDS = [
  'id', 'approvalStatus', 'approvedBy', 'approvedAt', 'submittedBy', 'submittedAt',
  'firstPublishedAt', 'publishedAt', 'scheduledAt', 'scheduledBy', 'scheduledDespiteDuplicate', 'scheduleError', 'scheduleFor', 'cancelSchedule',
  'rejectionReason', 'publishedSnapshot', 'ingest', 'origin', 'viewsCount',
  'sourceHistory', 'possibleDuplicates', 'confirmDuplicate', 'saveAsDraft', 'publishNow', 'relatedJobs', 'structuredData', 'canonicalUrl', 'quality', 'hasLiveVersion', 'links', 'pageViews'
];

const HTML_FIELDS = ['descriptionHtml', 'noteHtml'];
const URL_FIELDS = ['officialApplyUrl', 'officialNotificationPdf', 'notificationPdfUrl', 'officialWebsite', 'imageUrl'];

function cleanInput(input: Partial<JobNotification>): Partial<JobNotification> {
  const out: Record<string, unknown> = { ...input };
  for (const key of SERVER_FIELDS) delete out[key];
  for (const key of HTML_FIELDS) if (key in out) out[key] = cleanHtml(out[key]);
  for (const key of URL_FIELDS) if (key in out) out[key] = cleanUrl(out[key]);
  if (Array.isArray(out.state)) out.state = canonicalStates(out.state as string[]);
  if ('updates' in out) out.updates = cleanUpdates(out.updates);
  return out as Partial<JobNotification>;
}

const UPDATE_STATUSES = ['not_released', 'released', 'not_applicable'];

/** Keeps only known update kinds; a released update needs a link. */
function cleanUpdates(value: unknown): JobUpdates {
  const out: JobUpdates = {};
  if (!value || typeof value !== 'object') return out;
  for (const kind of UPDATE_KINDS) {
    const u = (value as Record<string, Record<string, unknown>>)[kind];
    if (!u || typeof u !== 'object' || !UPDATE_STATUSES.includes(String(u.status))) continue;
    const url = cleanUrl(u.url);
    const status = (u.status === 'released' && !url ? 'not_released' : u.status) as UpdateStatus;
    out[kind] = {
      status,
      ...(url ? { url } : {}),
      ...(toIsoDate(u.date) ? { date: toIsoDate(u.date) } : {}),
      ...(cleanText(u.note, 200) ? { note: cleanText(u.note, 200) } : {})
    };
  }
  return out;
}

/** Closed is derived from the last date, so expired jobs never show as open. */
function withEffectiveStatus(job: JobNotification): JobNotification {
  return {
    ...job,
    status: isPastDate(job.lastDateToApply) ? 'Closed' : job.status,
    importantDates: (job.importantDates || []).map((d) => ({ ...d, isPassed: isPastDate(d.date) }))
  };
}

/** What visitors see: the approved job, or the last approved version of an edited one. */
function publicVersions(jobs: readonly JobNotification[]): JobNotification[] {
  return jobs
    .map((j) => (j.approvalStatus === 'approved' ? j : j.publishedSnapshot))
    .filter((j): j is JobNotification => Boolean(j) && isPublishable(j as JobNotification));
}

/** Scraped jobs are shown only if a person approved them and the required details are present. */
function isPublishable(job: JobNotification): boolean {
  if (job.origin !== 'ai-scraper') return true;
  return Boolean(job.approvedBy) && job.approvedBy !== 'auto-publish' && checkQuality(job).blocking.length === 0;
}

function snapshotOf(job: JobNotification): JobNotification | undefined {
  if (job.approvalStatus !== 'approved') return job.publishedSnapshot;
  const { publishedSnapshot: _p, ingest: _i, sourceHistory: _h, ...rest } = job;
  return rest;
}

const MAX_HISTORY = 60;

function withHistory(job: JobNotification, entry: Omit<SourceEvent, 'at'>): SourceEvent[] {
  return [...(job.sourceHistory || []), { at: new Date().toISOString(), ...entry }].slice(-MAX_HISTORY);
}

/** Comparable text of a value: key order, empty values and computed flags do not count. */
function stable(value: unknown): string {
  if (value === undefined || value === null || value === '' || value === 0 || value === false) return '';
  if (Array.isArray(value)) return value.length ? `[${value.map(stable).join(',')}]` : '';
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([k]) => k !== 'isPassed')
      .map(([k, v]) => [k, stable(v)])
      .filter(([, v]) => v !== '')
      .sort(([a], [b]) => a.localeCompare(b));
    return entries.length ? JSON.stringify(entries) : '';
  }
  return String(value);
}

/** Derived or housekeeping fields that do not mean "an admin changed the content". */
const NOT_CONTENT = ['status', 'seo', 'lastUpdated', 'isNew'];

function changedFields(current: JobNotification, input: Partial<JobNotification>): string[] {
  return (Object.keys(input) as Array<keyof JobNotification>).filter(
    (key) => !NOT_CONTENT.includes(key) && stable(input[key]) !== stable(current[key])
  );
}

/** Fields that hold the same fact: editing one protects all of them. */
const LINKED_FIELDS = [
  ['salary', 'salaryDisplay'],
  ['officialNotificationPdf', 'notificationPdfUrl'],
  ['minAge', 'maxAge', 'ageLimit']
];

function protectedByAdmin(edited: string[] = []): Set<string> {
  const out = new Set(edited);
  for (const group of LINKED_FIELDS) {
    if (group.some((f) => out.has(f))) group.forEach((f) => out.add(f));
  }
  return out;
}

export class PossibleDuplicateError extends Error {
  constructor(public duplicates: PossibleDuplicate[]) {
    super(`This looks like a duplicate of: ${duplicates.map((d) => `"${d.title}" (${d.approvalStatus})`).join(', ')}`);
  }
}

export interface BulkApprovalResult {
  count: number;
  skipped: Array<{ id: string; title: string; reason: string }>;
}

export class PublishBlockedError extends Error {
  constructor(title: string, public issues: string[]) {
    super(`Cannot publish "${title}": ${issues.join('; ')}`);
  }
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** Cuts a slug to max length at a hyphen, never mid-word. */
function capSlug(slug: string, max = 80): string {
  if (slug.length <= max) return slug;
  const cut = slug.slice(0, max + 1);
  const at = cut.lastIndexOf('-');
  return (at > 20 ? cut.slice(0, at) : slug.slice(0, max)).replace(/-+$/, '');
}

function abbreviationOf(raw: Partial<JobNotification>): string {
  const org = (raw.organization || '').trim();
  return raw.orgAbbreviation || (org ? org.split(' ').map((w) => w[0]).join('').slice(0, 6) : '');
}

/**
 * SEO-friendly job address: organisation + post + year,
 * e.g. "nabfid-ceo-recruitment-2026". Removes cut-off endings such as "-p".
 */
function smartSlug(raw: Partial<JobNotification>, given?: string): string {
  let base = toSlug(given || raw.title || '').replace(/(-[a-z])+$/, '');
  const abbr = toSlug(abbreviationOf(raw));
  if (abbr && !`-${base}-`.includes(`-${abbr}-`)) base = base ? `${abbr}-${base}` : abbr;
  // Long titles: keep the first words only, so the address stays short and readable
  base = capSlug(base, 50).replace(/(-(and|or|of|for|the|in|to|at|cum|amp|[a-z]))+$/, '');
  if (!/(^|-)20\d\d(-|$)/.test(base)) {
    const year = (String(raw.lastDateToApply || raw.notificationDate || '').match(/20\d\d/) || [])[0] || String(new Date().getFullYear());
    base = `${base}${/(^|-)recruitment(-|$)/.test(base) ? '' : '-recruitment'}-${year}`;
  }
  return capSlug(base.replace(/^-+/, ''), 70);
}

/** Old generic or cut slugs ("assistant", "avp-it", "...-25-p") that deserve a better address. */
function isWeakSlug(slug: string): boolean {
  const core = slug.replace(/-\d+$/, '');
  return core.split('-').filter(Boolean).length < 3 || /-[a-z]$/.test(slug) || slug.length > 70;
}

/** True for titles such as "... for 44228 Gramin Dak Sevak Posts". */
const statesPostCount = (title = '') => /\d[\d,]*\+?\s*(?:[a-z]+\s+){0,4}(?:posts?|vacanc(?:y|ies))\b/i.test(title);

function buildAutoSeo(job: Partial<JobNotification>, slug: string): SeoMetadata {
  const existing = job.seo || {};
  const org = job.organization || 'Government Authority';
  const posts = job.postNames?.length ? job.postNames : [job.title || 'Posts'];
  const quals = job.qualifications || [];
  const vacancies = job.totalVacancies || 0;

  return {
    metaTitle:
      existing.metaTitle?.trim() ||
      `${job.title || org}${vacancies && !statesPostCount(job.title) ? ` – ${vacancies.toLocaleString('en-IN')} Posts` : ''}`.slice(0, 65),
    metaDescription:
      existing.metaDescription?.trim() ||
      [
        `${org} recruitment: ${job.title || posts.join(', ')}.`,
        vacancies ? `${vacancies.toLocaleString('en-IN')} vacancies.` : '',
        quals.length ? `Qualification: ${quals.join(', ')}.` : '',
        job.lastDateToApply ? `Last date: ${job.lastDateToApply}.` : ''
      ].filter(Boolean).join(' ').slice(0, 165),
    keywords:
      existing.keywords && existing.keywords.length > 0
        ? existing.keywords
        : [
            job.title || '',
            `${job.orgAbbreviation || job.department || 'govt'} recruitment`,
            ...posts,
            `${job.department || 'government'} govt jobs`,
            ...quals.map((q) => `${q} govt jobs`)
          ].filter(Boolean),
    canonicalUrl: existing.canonicalUrl?.trim() || `/jobs/${slug}`,
    ogTitle: existing.ogTitle?.trim() || job.title,
    ogDescription: existing.ogDescription?.trim() || existing.metaDescription || job.overview,
    ogImage: existing.ogImage?.trim() || '',
    noIndex: Boolean(existing.noIndex)
  };
}

function normalizeJobDefaults(
  raw: Partial<JobNotification>,
  existingSlugs: Set<string>,
  submittedBy = 'admin',
  forcePending = true
): JobNotification {
  const baseTitle = (raw.title || 'Untitled Govt Recruitment').trim();
  const wantedSlug = smartSlug(raw, raw.slug || baseTitle) || `job-${Date.now()}`;
  let slug = wantedSlug;
  let suffix = 1;
  while (existingSlugs.has(slug)) {
    slug = `${wantedSlug}-${suffix++}`;
  }
  existingSlugs.add(slug);

  const arr = <T>(v: T[] | undefined): T[] => (Array.isArray(v) ? v : []);
  const postNames = arr(raw.postNames);
  const qualifications = arr(raw.qualifications);
  const states = arr(raw.state).length > 0 ? (raw.state as string[]) : ['All India'];

  const totalVacancies = Number(raw.totalVacancies) || 0;
  const minAge = Number(raw.minAge) || 0;
  const maxAge = Number(raw.maxAge) || 0;
  const salaryText = raw.salary || raw.salaryDisplay || '';
  const notifDate = raw.notificationDate || todayIST();
  const lastDate = raw.lastDateToApply || '';
  const officialApplyUrl = raw.officialApplyUrl || '';
  const officialPdf = raw.officialNotificationPdf || raw.notificationPdfUrl || '';
  const org = (raw.organization || '').trim();

  const nowIso = new Date().toISOString();
  const approvalStatus: ApprovalStatus = forcePending
    ? 'pending'
    : (raw.approvalStatus || 'approved');

  const normalized: JobNotification = {
    ...raw,
    id: raw.id || `job-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    slug,
    title: baseTitle,
    organization: org,
    orgAbbreviation: raw.orgAbbreviation || org.split(' ').map((w) => w[0]).join('').slice(0, 6).toUpperCase(),
    orgType: raw.orgType || (states.includes('All India') ? 'Central Govt' : 'State Govt'),
    logoText: raw.logoText || raw.orgAbbreviation || raw.department || 'GOVT',
    logoBg: raw.logoBg || 'bg-blue-800',
    totalVacancies,
    postNames,
    qualifications,
    department: raw.department || 'Other',
    state: states,
    status: raw.status || 'Open',
    notificationDate: notifDate,
    lastDateToApply: lastDate,
    ageLimit: raw.ageLimit || (minAge && maxAge ? `${minAge}–${maxAge} years` : ''),
    minAge,
    maxAge,
    applicationFee: raw.applicationFee || '',
    salary: salaryText,
    salaryDisplay: raw.salaryDisplay || salaryText,
    selectionProcess: arr(raw.selectionProcess),
    overview: raw.overview?.trim() || '',
    importantDates: arr(raw.importantDates),
    vacancyDetails: arr(raw.vacancyDetails),
    eligibilityCriteria: raw.eligibilityCriteria || { education: '', nationality: '' },
    ageRelaxation: arr(raw.ageRelaxation),
    feeDetails: arr(raw.feeDetails),
    howToApply: arr(raw.howToApply),
    officialNotificationPdf: officialPdf,
    notificationPdfUrl: officialPdf,
    officialApplyUrl,
    faqs: arr(raw.faqs),
    sourceAuthorityName: raw.sourceAuthorityName || org,
    lastUpdated: todayIST(),
    viewsCount: raw.viewsCount || 0,
    isNew: raw.isNew ?? true,
    approvalStatus,
    submittedBy: raw.submittedBy || submittedBy,
    submittedAt: raw.submittedAt || nowIso,
    approvedBy: approvalStatus === 'approved' ? (raw.approvedBy || submittedBy) : undefined,
    approvedAt: approvalStatus === 'approved' ? (raw.approvedAt || nowIso) : undefined,
    firstPublishedAt: raw.firstPublishedAt || (approvalStatus === 'approved' ? raw.approvedAt || nowIso : undefined)
  };

  normalized.seo = buildAutoSeo(normalized, slug);
  return normalized;
}

/**
 * True once visitors and Google may know the job's address. From then on the slug is locked:
 * every change would add one more redirect and put an indexed page at risk.
 */
export function hasPublicAddress(job: Partial<JobNotification>): boolean {
  return job.approvalStatus === 'approved' || Boolean(job.publishedSnapshot) || Boolean(job.firstPublishedAt);
}

function withoutSchedule(job: JobNotification): JobNotification {
  const { scheduledAt: _a, scheduledBy: _b, scheduledDespiteDuplicate: _d, scheduleError: _e, ...rest } = job;
  return rest;
}

const isScheduled = (job: JobNotification): boolean => job.approvalStatus === 'pending' && Boolean(job.scheduledAt);

/** True when the last date to apply (India) is already over at the given time. */
function lastDateOver(job: JobNotification, time: number): boolean {
  const last = toIsoDate(job.lastDateToApply);
  return Boolean(last) && String(last) < new Date(time + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

const MAX_SCHEDULE_DAYS = 90;

/** Slugs in use now or in the past: a new job never takes an address another job had. */
function usedSlugs(jobs: JobNotification[]): Set<string> {
  return new Set(jobs.flatMap((j) => [j.slug, ...(j.previousSlugs || []), j.publishedSnapshot?.slug].filter((x): x is string => !!x)));
}

export class JobModel {
  /**
   * Gives generic / cut / very long slugs a proper address before the job is published.
   * Published jobs keep their address, whatever it looks like.
   * Runs on every load but only does work when such a slug exists (then it is fixed for good).
   */
  private static tidySlugs(jobs: JobNotification[]): void {
    if (!jobs.some((j) => isWeakSlug(j.slug) && !hasPublicAddress(j))) return;
    const used = usedSlugs(jobs);
    let changed = false;
    for (const job of jobs) {
      if (!isWeakSlug(job.slug) || hasPublicAddress(job)) continue;
      const wanted = smartSlug(job, job.title);
      if (!wanted || wanted === job.slug || isWeakSlug(wanted)) continue;
      let slug = wanted;
      let n = 1;
      while (used.has(slug)) slug = `${wanted}-${n++}`;
      used.add(slug);
      const old = job.slug;
      job.previousSlugs = [...new Set([...(job.previousSlugs || []), old])].slice(-20);
      job.slug = slug;
      if (job.seo && (!job.seo.canonicalUrl || job.seo.canonicalUrl === `/jobs/${old}`)) job.seo.canonicalUrl = `/jobs/${slug}`;
      const snap = job.publishedSnapshot;
      if (snap && snap.slug === old) {
        snap.slug = slug;
        snap.previousSlugs = job.previousSlugs;
        if (snap.seo && (!snap.seo.canonicalUrl || snap.seo.canonicalUrl === `/jobs/${old}`)) snap.seo.canonicalUrl = `/jobs/${slug}`;
      }
      changed = true;
    }
    if (changed) this.saveJobs(jobs);
  }

  private static loadJobs(): JobNotification[] {
    const jobs = this.readJobs();
    this.tidySlugs(jobs);
    return jobs;
  }

  private static readJobs(): JobNotification[] {
    return JsonStore.read<JobNotification[]>(JOBS_FILE, () => {
      const slugs = new Set<string>();
      return SEED_JOBS.map((job) =>
        normalizeJobDefaults(
          { ...job, approvalStatus: 'approved', submittedBy: 'seed' },
          slugs,
          'seed',
          false
        )
      );
    });
  }

  private static tidied: readonly JobNotification[] | null = null;

  /** Every job, for reading only: one list shared by all requests until something is saved. */
  private static sharedJobs(): readonly JobNotification[] {
    const load = () => JsonStore.readShared<JobNotification>(JOBS_FILE, () => this.readJobs());
    let jobs = load();
    if (jobs !== this.tidied) {
      if (jobs.some((j) => isWeakSlug(j.slug) && !hasPublicAddress(j))) {
        this.loadJobs(); // gives those slugs a proper address and saves
        jobs = load();
      }
      this.tidied = jobs;
    }
    return jobs;
  }

  private static saveJobs(jobs: JobNotification[]): void {
    JsonStore.write(JOBS_FILE, jobs);
  }

  /**
   * Find jobs with filtering, sorting, and pagination
   */
  /** Open, approved jobs most opened by real visitors in the last 7 days (at least `minViews` opens). */
  public static async trending(limit = 6, minViews = 2): Promise<JobNotification[]> {
    const { jobs } = await this.find({ onlyApproved: true, sortBy: 'popular-week', limit: 200 });
    const views = PageViewModel.jobViews();
    return jobs
      .filter((j) => j.status !== 'Closed' && !isPastDate(j.lastDateToApply) && viewsOf(j, views).last7 >= minViews)
      .slice(0, limit);
  }

  /** Every job (all approval states) with its effective Open/Upcoming/Closed status, for reports. */
  public static allWithStatus(): JobNotification[] {
    return this.sharedJobs().map(withEffectiveStatus);
  }

  public static async find(filters: JobQueryFilters = {}): Promise<{
    jobs: JobNotification[];
    meta: PaginationMeta;
  }> {
    const all = this.sharedJobs();
    let result = (filters.onlyApproved ? publicVersions(all) : all).map(withEffectiveStatus);

    if (filters.origin) {
      result = result.filter((j) => (j.origin || 'manual') === filters.origin);
    }

    if (filters.program && (JOB_PROGRAMS as readonly string[]).includes(filters.program)) {
      result = result.filter((j) => inProgram(j, filters.program as JobProgram));
    }

    if (!filters.onlyApproved && filters.approvalStatus && filters.approvalStatus !== 'all') {
      result = result.filter((j) => (j.approvalStatus || 'approved') === filters.approvalStatus);
    }

    // Every word of the query must match (any order); best matches first unless a sort was chosen
    const byRelevance = Boolean(filters.query?.trim()) && (!filters.sortBy || filters.sortBy === 'relevance');
    if (filters.query && filters.query.trim().length > 0) {
      result = searchJobs(result, filters.query, addedAt);
    }

    if (filters.department && filters.department.trim().length > 0) {
      const dept = filters.department.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter(
        (j) => j.department.toLowerCase().replace(/[^a-z0-9]/g, '') === dept
      );
    }

    if (filters.qualification && filters.qualification.trim().length > 0) {
      const qual = filters.qualification.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter((j) =>
        j.qualifications.some(
          (q) => q.toLowerCase().replace(/[^a-z0-9]/g, '') === qual
        )
      );
    }

    if (filters.state && filters.state.trim().length > 0) {
      const stateQuery = stateKey(filters.state);
      result = result.filter((j) => j.state.some((s) => [stateQuery, 'allindia'].includes(stateKey(s))));
    }

    if (filters.status) {
      result = result.filter((j) => j.status === filters.status);
    }

    if (filters.addedSince) {
      const since = filters.addedSince;
      result = result.filter((j) => istDay(addedAt(j)) >= since);
    }

    if (filters.vacancies !== undefined) {
      result = result.filter((j) => (Number(j.totalVacancies) || 0) === filters.vacancies);
    }

    if (filters.seo && !filters.onlyApproved) {
      const wanted = filters.seo;
      result = result.filter((j) => matchesSeo(j, wanted));
    }

    if (filters.isWalkIn !== undefined) {
      result = result.filter((j) => Boolean(j.isWalkIn) === filters.isWalkIn);
    }

    if (filters.update) {
      const kind = filters.update;
      const state = (j: JobNotification) => j.updates?.[kind]?.status;
      result = result.filter((j) => state(j) === 'released' || state(j) === 'not_released');
      // Released first, newest release first; awaited ones after, by exam date
      result.sort((a, b) => {
        const ra = state(a) === 'released' ? 0 : 1;
        const rb = state(b) === 'released' ? 0 : 1;
        if (ra !== rb) return ra - rb;
        const da = a.updates?.[kind]?.date || a.examDate || a.notificationDate || '';
        const db = b.updates?.[kind]?.date || b.examDate || b.notificationDate || '';
        return ra === 0 ? db.localeCompare(da) : da.localeCompare(db);
      });
    }

    if (filters.minSalary !== undefined) {
      result = result.filter((j) => (j.minSalary || j.salaryNum || 0) >= (filters.minSalary || 0));
    }
    if (filters.maxSalary !== undefined) {
      result = result.filter((j) => (j.maxSalary || j.salaryNum || Infinity) <= (filters.maxSalary || Infinity));
    }

    const views = PageViewModel.jobViews();
    switch (filters.update || byRelevance ? 'none' : filters.sortBy) {
      case 'none':
        break;
      case 'closing-soon':
        result.sort(
          (a, b) =>
            new Date(a.lastDateToApply).getTime() -
            new Date(b.lastDateToApply).getTime()
        );
        break;
      case 'vacancies-desc':
        result.sort((a, b) => b.totalVacancies - a.totalVacancies);
        break;
      case 'popular':
      case 'popular-week':
      case 'popular-today': {
        const key = filters.sortBy === 'popular-today' ? 'today' : filters.sortBy === 'popular-week' ? 'last7' : 'total';
        const score = new Map(result.map((j) => [j.id, viewsOf(j, views)]));
        result.sort((a, b) => score.get(b.id)![key] - score.get(a.id)![key] || score.get(b.id)!.total - score.get(a.id)!.total);
        break;
      }
      case 'recently-added':
        result.sort((a, b) => addedAt(b).localeCompare(addedAt(a)));
        break;
      case 'latest':
      default:
        result.sort(
          (a, b) =>
            new Date(b.notificationDate).getTime() -
            new Date(a.notificationDate).getTime()
        );
        break;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, Math.min(5000, filters.limit || 10));
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limit) || 1;
    const startIndex = (page - 1) * limit;
    const pageItems = result.slice(startIndex, startIndex + limit);
    // Admins are warned about look-alike jobs; visitors never receive this
    const paginatedItems = filters.onlyApproved || filters.skipLookalikes
      ? pageItems
      : pageItems.map((j) => ({ ...j, pageViews: viewsOf(j, views), possibleDuplicates: findPossibleDuplicates(j, all) }));

    const meta: PaginationMeta = {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };

    return { jobs: paginatedItems, meta };
  }

  public static async findOne(
    identifier: string,
    onlyApproved = false
  ): Promise<JobNotification | null> {
    const jobs = this.sharedJobs();
    const norm = identifier.toLowerCase().trim();
    const job = (onlyApproved ? publicVersions(jobs) : jobs).find(
      (j) => j.id === identifier || j.slug.toLowerCase() === norm
    );
    if (!job) {
      // An old address of a job whose URL changed: return that job (the page redirects to its current URL)
      const moved = jobs.find(
        (j) => j.slug.toLowerCase() === norm || (j.previousSlugs || []).some((x) => x.toLowerCase() === norm)
      );
      return moved && moved.id !== identifier ? this.findOne(moved.id, onlyApproved) : null;
    }
    const out = withEffectiveStatus(job);
    return onlyApproved ? out : { ...out, possibleDuplicates: findPossibleDuplicates(out, jobs) };
  }

  /** Create a job. It waits as 'pending' unless saved as a draft. */
  public static async create(
    data: Partial<JobNotification>,
    submittedBy = 'admin',
    status: 'draft' | 'pending' = 'pending'
  ): Promise<JobNotification> {
    const jobs = this.loadJobs();
    const slugs = usedSlugs(jobs);
    const created = normalizeJobDefaults(cleanInput(data), slugs, submittedBy, true);
    created.approvalStatus = status;
    created.origin = 'manual';
    jobs.unshift(created);
    this.saveJobs(jobs);
    return { ...created };
  }

  public static async createMany(
    items: Array<Partial<JobNotification>>,
    submittedBy = 'admin'
  ): Promise<JobNotification[]> {
    const jobs = this.loadJobs();
    const slugs = usedSlugs(jobs);
    const created = items.map((item) => {
      const job = normalizeJobDefaults(cleanInput(item), slugs, submittedBy, true);
      job.origin = 'bulk';
      return job;
    });
    this.saveJobs([...created, ...jobs]);
    return created.map((j) => ({ ...j }));
  }

  /** Edit a job. A live job stays visible in its approved form until the edit is approved. */
  public static async update(
    id: string,
    updates: Partial<JobNotification>,
    submittedBy = 'admin',
    asDraft = false,
    fromSource = false
  ): Promise<JobNotification | null> {
    const jobs = this.loadJobs();
    const index = jobs.findIndex((j) => j.id === id || j.slug === id);
    if (index === -1) return null;

    const current = jobs[index];
    const input = cleanInput(updates);
    let slug = current.slug;
    // A published job keeps its address (see hasPublicAddress): a slug sent with an edit or Excel is ignored
    const wanted = input.slug && !hasPublicAddress(current) ? toSlug(input.slug) : '';
    if (wanted && wanted !== current.slug) {
      const taken = jobs.some(
        (j, i) => i !== index && (j.slug === wanted || j.publishedSnapshot?.slug === wanted || (j.previousSlugs || []).includes(wanted))
      );
      slug = taken ? `${wanted}-${Date.now().toString(36)}` : wanted;
    }
    // Every address a job ever had keeps working: old ones redirect to the current one
    const previousSlugs =
      slug !== current.slug
        ? [...new Set([...(current.previousSlugs || []), current.slug, current.publishedSnapshot?.slug].filter((x): x is string => !!x && x !== slug))].slice(-20)
        : current.previousSlugs;
    const pdf = input.officialNotificationPdf ?? input.notificationPdfUrl ?? current.officialNotificationPdf;
    const merged: JobNotification = {
      ...current,
      ...input,
      slug,
      previousSlugs,
      salary: input.salary ?? input.salaryDisplay ?? current.salary,
      salaryDisplay: input.salaryDisplay ?? input.salary ?? current.salaryDisplay,
      officialNotificationPdf: pdf,
      notificationPdfUrl: pdf,
      lastUpdated: todayIST(),
      publishedSnapshot: snapshotOf(current),
      approvalStatus: asDraft ? 'draft' : 'pending',
      submittedBy,
      submittedAt: new Date().toISOString(),
      rejectionReason: undefined,
      ingest: current.ingest
        ? {
            ...current.ingest,
            editedByAdmin: true,
            adminEditedFields: fromSource
              ? current.ingest.adminEditedFields
              : [...new Set([...(current.ingest.adminEditedFields || []), ...changedFields(current, input)])]
          }
        : undefined,
      sourceHistory: current.ingest && !fromSource
        ? withHistory(current, { event: 'edited', by: submittedBy, fields: changedFields(current, input) })
        : current.sourceHistory
    };
    merged.seo = buildAutoSeo(merged, merged.slug);

    jobs[index] = merged;
    this.saveJobs(jobs);
    return { ...merged };
  }

  /** approved = publish; draft = unpublish; rejected keeps any live version online. */
  public static async setApproval(
    id: string,
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string,
    confirmDuplicate = false
  ): Promise<JobNotification | null> {
    const jobs = this.loadJobs();
    const updated = this.applyApproval(jobs, id, status, adminEmail, rejectionReason, confirmDuplicate);
    if (!updated) return null;
    this.saveJobs(jobs);
    return { ...updated };
  }

  /** Changes the approval inside `jobs` without saving. */
  private static applyApproval(
    jobs: JobNotification[],
    id: string,
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string,
    confirmDuplicate = false
  ): JobNotification | null {
    const index = jobs.findIndex((j) => j.id === id || j.slug === id);
    if (index === -1) return null;

    const current = jobs[index];
    if (status === 'approved') {
      const { blocking } = checkQuality(current);
      if (blocking.length) throw new PublishBlockedError(current.title, blocking);
      if (current.origin === 'ai-scraper' && current.approvalStatus !== 'approved' && !confirmDuplicate) {
        const duplicates = findPossibleDuplicates(current, jobs).filter((d) => d.approvalStatus !== 'rejected');
        if (duplicates.length) throw new PossibleDuplicateError(duplicates);
      }
    }
    const event: SourceEvent['event'] =
      status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : status === 'draft' ? 'unpublished' : 'submitted';
    const keepLive = status === 'rejected' || (status === 'pending' && current.approvalStatus !== 'approved');
    const updated: JobNotification = {
      ...withoutSchedule(current),
      approvalStatus: status,
      publishedSnapshot: keepLive ? current.publishedSnapshot : undefined,
      approvedBy: status === 'approved' ? adminEmail : undefined,
      approvedAt: status === 'approved' ? new Date().toISOString() : undefined,
      // First time on the website; re-approving an edit keeps the original date.
      firstPublishedAt:
        current.firstPublishedAt ||
        current.publishedSnapshot?.firstPublishedAt ||
        (current.approvalStatus === 'approved' ? current.approvedAt : undefined) ||
        current.publishedSnapshot?.approvedAt ||
        (status === 'approved' ? new Date().toISOString() : undefined),
      rejectionReason: status === 'rejected' ? rejectionReason || 'Rejected by admin' : undefined,
      ingest: current.ingest ? { ...current.ingest, reviewed: current.ingest.reviewed || status !== 'pending' } : undefined,
      sourceHistory: current.ingest ? withHistory(current, { event, by: adminEmail }) : current.sourceHistory
    };
    jobs[index] = updated;
    return updated;
  }

  /** Publish a pending job by itself at a later time. The same checks as "Publish now" run now and again at that time. */
  public static async schedule(id: string, at: string, adminEmail: string, confirmDuplicate = false): Promise<JobNotification | null> {
    const jobs = this.loadJobs();
    const index = jobs.findIndex((j) => j.id === id);
    if (index === -1) return null;
    const current = jobs[index];
    const time = new Date(at).getTime();
    const issues = [...checkQuality(current).blocking];
    if (!Number.isFinite(time)) issues.push('Schedule date and time are not valid');
    else if (time < Date.now()) issues.push('Schedule time must be in the future');
    else if (time > Date.now() + MAX_SCHEDULE_DAYS * 86_400_000) issues.push(`Schedule time must be within ${MAX_SCHEDULE_DAYS} days`);
    else if (lastDateOver(current, time)) issues.push('The last date to apply is before the schedule time');
    if (issues.length) throw new PublishBlockedError(current.title, issues);
    if (current.origin === 'ai-scraper' && !confirmDuplicate) {
      const duplicates = findPossibleDuplicates(current, jobs).filter((d) => d.approvalStatus !== 'rejected');
      if (duplicates.length) throw new PossibleDuplicateError(duplicates);
    }
    jobs[index] = {
      ...withoutSchedule(current),
      approvalStatus: 'pending',
      publishedSnapshot: snapshotOf(current),
      scheduledAt: new Date(time).toISOString(),
      scheduledBy: adminEmail,
      ...(confirmDuplicate ? { scheduledDespiteDuplicate: true } : {})
    };
    this.saveJobs(jobs);
    return { ...jobs[index] };
  }

  public static async cancelSchedule(id: string): Promise<JobNotification | null> {
    const jobs = this.loadJobs();
    const index = jobs.findIndex((j) => j.id === id);
    if (index === -1) return null;
    if (jobs[index].scheduledAt || jobs[index].scheduleError) {
      jobs[index] = withoutSchedule(jobs[index]);
      this.saveJobs(jobs);
    }
    return { ...jobs[index] };
  }

  /** Time (ms) of the earliest scheduled job, or null. */
  public static nextScheduledAt(): number | null {
    const times = this.sharedJobs().filter(isScheduled).map((j) => new Date(j.scheduledAt as string).getTime());
    return times.length ? Math.min(...times) : null;
  }

  /** Publishes every scheduled job whose time has come. A job that no longer passes the checks stays pending with the reason. */
  public static async publishDue(now = Date.now()): Promise<{ published: string[]; failed: string[] }> {
    const out = { published: [] as string[], failed: [] as string[] };
    const due = this.sharedJobs().filter((j) => isScheduled(j) && new Date(j.scheduledAt as string).getTime() <= now);
    for (const job of due) {
      try {
        if (lastDateOver(job, now)) throw new PublishBlockedError(job.title, ['The last date to apply has passed']);
        await this.setApproval(job.id, 'approved', job.scheduledBy || 'admin', undefined, job.scheduledDespiteDuplicate === true);
        out.published.push(job.id);
      } catch (error) {
        const reason =
          error instanceof PublishBlockedError ? error.issues.join('; ')
          : error instanceof PossibleDuplicateError ? 'possible duplicate, publish it individually'
          : null;
        if (reason === null) throw error;
        const jobs = this.loadJobs();
        const index = jobs.findIndex((j) => j.id === job.id);
        jobs[index] = { ...withoutSchedule(jobs[index]), scheduleError: `Scheduled publish did not happen: ${reason}` };
        this.saveJobs(jobs);
        out.failed.push(job.id);
      }
    }
    return out;
  }

  public static async bulkSetApproval(
    ids: string[],
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ): Promise<BulkApprovalResult> {
    const out: BulkApprovalResult = { count: 0, skipped: [] };
    // One load and one save for the whole selection
    const jobs = this.loadJobs();
    for (const id of ids) {
      try {
        // "Approve all / selected" must not publish a scheduled job early; open the job to publish it now
        const waiting = status === 'approved' ? jobs.find((j) => (j.id === id || j.slug === id) && isScheduled(j)) : undefined;
        if (waiting) {
          out.skipped.push({ id, title: waiting.title, reason: 'scheduled for later' });
          continue;
        }
        if (this.applyApproval(jobs, id, status, adminEmail, rejectionReason)) out.count++;
      } catch (error) {
        const title = jobs.find((j) => j.id === id || j.slug === id)?.title || id;
        if (error instanceof PublishBlockedError) out.skipped.push({ id, title, reason: error.issues.join('; ') });
        else if (error instanceof PossibleDuplicateError) out.skipped.push({ id, title, reason: 'possible duplicate, approve it individually' });
        else throw error;
      }
    }
    if (out.count) this.saveJobs(jobs);
    return out;
  }

  /**
   * "Do you already have these?" for the scraper, BEFORE it spends AI on them. Read only.
   * A record is matched by its external id, by an exact duplicate (same notice), or (notices
   * not read yet) by its notification / apply link.
   */
  public static checkIngested(
    source: string,
    records: { externalId: string; data: Partial<JobNotification>; urls: string[] }[]
  ): { externalId: string; state: 'new' | 'in_portal' | 'duplicate' | 'deleted'; approvalStatus?: string; reviewed?: boolean; title?: string }[] {
    const jobs = this.sharedJobs();
    const keyed = jobs.map((j) => ({ j, keys: storedKeys(j), source: normUrl(j.ingest?.sourceUrl) }));
    return records.map(({ externalId, data, urls }) => {
      const own = jobs.find((j) => j.ingest?.externalId === externalId && j.ingest.source === source);
      if (own)
        return {
          externalId,
          state: 'in_portal' as const,
          approvalStatus: own.approvalStatus,
          reviewed: Boolean(own.ingest?.reviewed || own.ingest?.editedByAdmin || own.approvalStatus !== 'pending'),
          title: own.title
        };
      if (AutomationModel.wasDeleted(source, externalId)) return { externalId, state: 'deleted' as const };
      if (data.title && data.organization) {
        const keys = duplicateKeys(data);
        const twin = keyed.find((k) => compareJobs(keys, k.keys).level === 'exact');
        if (twin) return { externalId, state: 'duplicate' as const, approvalStatus: twin.j.approvalStatus, title: twin.j.title };
      }
      const links = urls.map((u) => normUrl(u)).filter(Boolean);
      if (links.length) {
        const twin = keyed.find((k) => links.some((l) => l === k.keys.pdf || l === k.keys.apply || l === k.source));
        if (twin) return { externalId, state: 'duplicate' as const, approvalStatus: twin.j.approvalStatus, title: twin.j.title };
      }
      return { externalId, state: 'new' as const };
    });
  }

  /**
   * Create or refresh a job sent by an external source. New jobs always wait as 'pending',
   * and nothing an admin has touched is ever overwritten.
   */
  public static async upsertIngested(
    data: Partial<JobNotification>,
    meta: Pick<IngestMeta, 'externalId' | 'source' | 'sourceName' | 'sourceUrl' | 'evidence' | 'issues' | 'hash'>
  ): Promise<{ result: 'created' | 'updated' | 'unchanged' | 'update_pending' | 'duplicate' | 'ignored'; job: JobNotification | null }> {
    const jobs = this.loadJobs();
    const receivedAt = new Date().toISOString();
    const trail = { source: meta.source, externalId: meta.externalId, sourceUrl: meta.sourceUrl };
    const index = jobs.findIndex((j) => j.ingest?.externalId === meta.externalId && j.ingest.source === meta.source);

    if (index === -1) {
      if (AutomationModel.wasDeleted(meta.source, meta.externalId)) return { result: 'ignored', job: null };

      const keys = duplicateKeys(data);
      const twinIndex = jobs.findIndex((j) => compareJobs(keys, duplicateKeys(j)).level === 'exact');
      if (twinIndex !== -1) {
        const twin = jobs[twinIndex];
        const seen = twin.sourceHistory?.some(
          (e) => e.event === 'duplicate_received' && e.externalId === meta.externalId && e.source === meta.source
        );
        if (!seen) {
          jobs[twinIndex] = { ...twin, sourceHistory: withHistory(twin, { event: 'duplicate_received', ...trail }) };
          this.saveJobs(jobs);
        }
        return { result: 'duplicate', job: jobs[twinIndex] };
      }

      const slugs = usedSlugs(jobs);
      const job = normalizeJobDefaults(data, slugs, meta.source, true);
      job.approvalStatus = 'pending';
      job.origin = 'ai-scraper';
      job.ingest = { ...meta, receivedAt, sourceData: data };
      job.sourceHistory = [{ at: receivedAt, event: 'received', ...trail }];
      jobs.unshift(job);
      this.saveJobs(jobs);
      return { result: 'created', job: { ...job, possibleDuplicates: findPossibleDuplicates(job, jobs) } };
    }

    const current = jobs[index];
    const ingest = current.ingest as IngestMeta;
    if (ingest.hash === meta.hash) return { result: 'unchanged', job: current };
    if (current.approvalStatus === 'rejected') return { result: 'ignored', job: current };

    const previous = (ingest.sourceData || current) as Partial<JobNotification>;
    const fresh = (Object.keys(data) as Array<keyof JobNotification>).filter((key) => {
      if (key === 'seo' || key === 'marketing') return false;
      return stable(data[key]) !== '' && stable(data[key]) !== stable(previous[key]);
    });

    const untouched =
      current.approvalStatus === 'pending' && !ingest.editedByAdmin && !ingest.reviewed && !current.publishedSnapshot;
    if (untouched) {
      const merged: JobNotification = {
        ...current,
        ...data,
        slug: current.slug,
        notificationDate: data.notificationDate || current.notificationDate,
        lastUpdated: todayIST(),
        ingest: { ...meta, receivedAt, sourceData: data },
        sourceHistory: withHistory(current, { event: 'source_update', ...trail, fields: fresh })
      };
      merged.seo = buildAutoSeo({ ...merged, seo: data.seo }, merged.slug);
      jobs[index] = merged;
      this.saveJobs(jobs);
      return { result: 'updated', job: { ...merged, possibleDuplicates: findPossibleDuplicates(merged, jobs) } };
    }

    // Keep earlier changes that nobody has reviewed yet
    const patch = {
      ...ingest.incomingUpdate?.data,
      ...Object.fromEntries(fresh.map((k) => [k, data[k]]))
    } as Partial<JobNotification>;
    const changes = Object.keys(patch);
    const locked = protectedByAdmin(ingest.adminEditedFields);
    const conflicts = changes.filter((k) => locked.has(k));
    jobs[index] = {
      ...current,
      ingest: {
        ...ingest,
        hash: meta.hash,
        receivedAt,
        sourceData: data,
        incomingUpdate: changes.length
          ? { receivedAt, changes, data: patch, conflicts, evidence: meta.evidence, sourceUrl: meta.sourceUrl }
          : undefined
      },
      sourceHistory: fresh.length ? withHistory(current, { event: 'update_held', ...trail, fields: fresh }) : current.sourceHistory
    };
    this.saveJobs(jobs);
    return { result: fresh.length ? 'update_pending' : 'unchanged', job: jobs[index] };
  }

  /** Apply or dismiss newer source data held on a job. Admin-edited fields are never replaced. */
  public static async resolveIncoming(
    id: string,
    apply: boolean,
    adminEmail: string
  ): Promise<{ job: JobNotification; applied: string[]; kept: string[] } | null> {
    const found = this.loadJobs().find((j) => j.id === id);
    const incoming = found?.ingest?.incomingUpdate;
    if (!found || !incoming) return null;

    const protectedFields = protectedByAdmin(found.ingest?.adminEditedFields);
    const applied = apply ? incoming.changes.filter((k) => !protectedFields.has(k)) : [];
    const kept = apply ? incoming.changes.filter((k) => protectedFields.has(k)) : [];
    if (applied.length) {
      const patch = Object.fromEntries(applied.map((k) => [k, (incoming.data as Record<string, unknown>)[k]]));
      await this.update(id, patch as Partial<JobNotification>, adminEmail, found.approvalStatus === 'draft', true);
    }

    const jobs = this.loadJobs();
    const index = jobs.findIndex((j) => j.id === id);
    const job = jobs[index];
    const ingest = job.ingest as IngestMeta;
    jobs[index] = {
      ...job,
      ingest: {
        ...ingest,
        incomingUpdate: undefined,
        evidence: applied.length ? { ...ingest.evidence, ...incoming.evidence } : ingest.evidence,
        sourceUrl: applied.length && incoming.sourceUrl ? incoming.sourceUrl : ingest.sourceUrl
      },
      sourceHistory: withHistory(job, {
        event: applied.length ? 'update_applied' : 'update_dismissed',
        by: adminEmail,
        fields: applied.length ? applied : incoming.changes
      })
    };
    this.saveJobs(jobs);
    return { job: { ...jobs[index] }, applied, kept };
  }

  public static async delete(id: string): Promise<boolean> {
    const jobs = this.loadJobs();
    const filtered = jobs.filter((j) => j.id !== id && j.slug !== id);
    if (filtered.length === jobs.length) return false;
    // A deleted scraped job must not come back on the next send
    for (const gone of jobs.filter((j) => j.id === id || j.slug === id)) {
      if (gone.ingest) AutomationModel.rememberDeleted(gone.ingest.source, gone.ingest.externalId);
    }
    this.saveJobs(filtered);
    return true;
  }

  /** Deletes many jobs with one save. Returns how many were removed. */
  public static async bulkDelete(ids: string[]): Promise<number> {
    const wanted = new Set(ids);
    const jobs = this.loadJobs();
    const gone = jobs.filter((j) => wanted.has(j.id) || wanted.has(j.slug));
    if (!gone.length) return 0;
    // A deleted scraped job must not come back on the next send
    for (const g of gone) if (g.ingest) AutomationModel.rememberDeleted(g.ingest.source, g.ingest.externalId);
    this.saveJobs(jobs.filter((j) => !gone.includes(j)));
    return gone.length;
  }

  public static async incrementViews(id: string): Promise<void> {
    const jobs = this.loadJobs();
    const job = jobs.find((j) => j.id === id || j.slug === id);
    if (job) {
      job.viewsCount = (job.viewsCount || 0) + 1;
      this.saveJobs(jobs);
    }
  }

  public static async getTaxonomies(onlyApproved = true) {
    const allJobs = this.sharedJobs();
    const jobs = (onlyApproved ? publicVersions(allJobs) : allJobs).map(withEffectiveStatus);

    const deptMap = new Map<string, number>();
    const qualMap = new Map<string, number>();
    const stateMap = new Map<string, number>();
    const postMap = new Map<string, number>();
    const statusMap = new Map<string, number>();

    for (const job of jobs) {
      deptMap.set(job.department, (deptMap.get(job.department) || 0) + 1);
      statusMap.set(job.status, (statusMap.get(job.status) || 0) + 1);

      job.qualifications.forEach((q) => {
        qualMap.set(q, (qualMap.get(q) || 0) + 1);
      });

      job.state.forEach((s) => {
        stateMap.set(s, (stateMap.get(s) || 0) + 1);
      });

      job.postNames.forEach((p) => {
        postMap.set(p, (postMap.get(p) || 0) + 1);
      });
    }

    return {
      totalJobs: jobs.length,
      draftCount: allJobs.filter((j) => j.approvalStatus === 'draft').length,
      pendingApprovalCount: allJobs.filter((j) => j.approvalStatus === 'pending').length,
      rejectedCount: allJobs.filter((j) => j.approvalStatus === 'rejected').length,
      totalVacancies: jobs.reduce((acc, j) => acc + (j.totalVacancies || 0), 0),
      departments: Array.from(deptMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      qualifications: Array.from(qualMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      states: Array.from(stateMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      posts: Array.from(postMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      statuses: Array.from(statusMap.entries()).map(([name, count]) => ({
        name,
        count
      })),
      // Same rules as the website's Walk-in / Internships / Apprenticeships pages, so menus can hide empty ones.
      programs: {
        walkIn: jobs.filter((j) => Boolean(j.isWalkIn)).length,
        internships: jobs.filter(isInternship).length,
        apprenticeships: jobs.filter(isApprenticeship).length
      }
    };
  }
}
