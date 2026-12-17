import { sitePostedUpdated } from '@/lib/job-format';
import { fetchPublicJobs, fetchPublicStates, fetchPublicTaxonomies, qualificationSlug, slugify } from '@/lib/api-client';
import type { PublicJobNotification } from '@/lib/api-client';

/** One search across the whole site: notifications (with their admit card / result / answer key / syllabus) and site sections. */

export type SectionKind = 'Exam updates' | 'State' | 'Department' | 'Qualification' | 'Section' | 'Page';

export interface SearchSection {
  label: string;
  href: string;
  kind: SectionKind;
}

export interface SearchJob {
  id: string;
  slug: string;
  title: string;
  organization: string;
  department: string;
  orgAbbreviation?: string;
  logoText?: string;
  status?: string;
  isNew?: boolean;
  lastDateToApply?: string;
  totalVacancies?: number;
  /** Exam updates this notice has, e.g. "Admit Card out". */
  updates: string[];
  /** When it was posted / last updated on this website (India time, readable). */
  posted?: string;
  updated?: string;
}

export interface SiteSearchResult {
  query: string;
  jobs: SearchJob[];
  sections: SearchSection[];
}

const UPDATE_LABEL: Record<string, string> = {
  admitCard: 'Admit Card',
  answerKey: 'Answer Key',
  result: 'Result',
  syllabus: 'Syllabus',
  interview: 'Interview'
};

/** Fixed sections, with the other words people use for them. */
const SECTIONS: (SearchSection & { aliases: string })[] = [
  { label: 'Admit Cards', href: '/admit-cards', kind: 'Exam updates', aliases: 'admit card hall ticket call letter exam date' },
  { label: 'Answer Keys', href: '/answer-keys', kind: 'Exam updates', aliases: 'answer key objection response sheet' },
  { label: 'Results', href: '/results', kind: 'Exam updates', aliases: 'result merit list cut off cutoff scorecard selected list' },
  { label: 'Syllabus & Exam Pattern', href: '/syllabus', kind: 'Exam updates', aliases: 'syllabus exam pattern' },
  { label: 'All Government Jobs', href: '/govt-jobs', kind: 'Section', aliases: 'all jobs latest govt jobs sarkari naukri vacancy recruitment' },
  { label: 'Walk-in Interview Jobs', href: '/walk-in-jobs', kind: 'Section', aliases: 'walk in walkin interview' },
  { label: 'Internships', href: '/internships', kind: 'Section', aliases: 'internship intern trainee' },
  { label: 'Apprenticeships', href: '/apprenticeships', kind: 'Section', aliases: 'apprentice apprenticeship iti trade' },
  { label: 'Jobs by State', href: '/jobs-by-state', kind: 'Section', aliases: 'state wise state jobs psc' },
  { label: 'Jobs by Department', href: '/jobs-by-department', kind: 'Section', aliases: 'department wise central government' },
  { label: 'Jobs by Qualification', href: '/jobs-by-qualification', kind: 'Section', aliases: 'qualification education 10th 12th graduate' },
  { label: 'Free Job Alerts', href: '/job-alerts', kind: 'Section', aliases: 'alert notification subscribe email whatsapp' },
  { label: 'About Us', href: '/about', kind: 'Page', aliases: 'about' },
  { label: 'Contact Us', href: '/contact', kind: 'Page', aliases: 'contact email support help' },
  { label: 'Editorial Policy', href: '/editorial-policy', kind: 'Page', aliases: 'editorial policy verification' },
  { label: 'Privacy Policy', href: '/privacy-policy', kind: 'Page', aliases: 'privacy policy cookies' },
  { label: 'Terms and Conditions', href: '/terms-and-conditions', kind: 'Page', aliases: 'terms conditions' },
  { label: 'Disclaimer', href: '/disclaimer', kind: 'Page', aliases: 'disclaimer' }
];

const FILLER = new Set(['job', 'jobs', 'vacancy', 'vacancies', 'recruitment', 'notification', 'govt', 'government', 'latest', 'new', 'apply', 'online', 'in', 'of', 'for', 'the', 'and', '2026', '2027']);

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

/** Every meaningful word of the query starts a word of the text. */
function matches(text: string, query: string): boolean {
  const have = words(text);
  const want = words(query).filter((w) => !FILLER.has(w));
  if (!want.length) return false;
  return want.every((w) => {
    const stem = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
    return have.some((h) => h.startsWith(stem));
  });
}

function toSearchJob(j: PublicJobNotification): SearchJob {
  const updates = Object.entries((j as { updates?: Record<string, { status?: string }> }).updates || {})
    .filter(([, u]) => u?.status === 'released' || u?.status === 'not_released')
    .map(([k, u]) => `${UPDATE_LABEL[k] || k} ${u.status === 'released' ? 'out' : 'awaited'}`);
  return {
    id: j.id,
    slug: j.slug,
    title: j.title,
    organization: j.organization,
    department: j.department,
    orgAbbreviation: j.orgAbbreviation,
    logoText: j.logoText,
    status: j.status,
    isNew: j.isNew,
    lastDateToApply: j.lastDateToApply,
    totalVacancies: j.totalVacancies,
    updates,
    ...sitePostedUpdated(j)
  };
}

export async function siteSearch(rawQuery: string, limit = 100): Promise<SiteSearchResult> {
  const query = rawQuery.trim().slice(0, 120);
  if (!query) return { query, jobs: [], sections: [] };

  const [jobs, taxonomies, states] = await Promise.all([
    fetchPublicJobs({ query, limit }).catch(() => [] as PublicJobNotification[]),
    fetchPublicTaxonomies().catch(() => null),
    fetchPublicStates().catch(() => [])
  ]);

  const sections: SearchSection[] = SECTIONS.filter((s) => matches(`${s.label} ${s.aliases}`, query)).map(({ label, href, kind }) => ({ label, href, kind }));
  const seen = new Set(sections.map((s) => s.href));
  const add = (s: SearchSection) => {
    if (!seen.has(s.href)) {
      seen.add(s.href);
      sections.push(s);
    }
  };
  for (const st of states) {
    if (matches(`${st.name} ${st.pscName || ''} ${st.capital || ''}`, query)) add({ label: `${st.name} Govt Jobs`, href: `/jobs-by-state/${st.slug}`, kind: 'State' });
  }
  for (const d of taxonomies?.departments || []) {
    if (matches(d.name, query)) add({ label: `${d.name} Jobs (${d.count})`, href: `/jobs-by-department/${slugify(d.name)}`, kind: 'Department' });
  }
  for (const q of taxonomies?.qualifications || []) {
    if (matches(q.name, query)) add({ label: `${q.name} Jobs (${q.count})`, href: `/jobs-by-qualification/${qualificationSlug(q.name)}`, kind: 'Qualification' });
  }

  return { query, jobs: jobs.map(toSearchJob), sections: sections.slice(0, 12) };
}
