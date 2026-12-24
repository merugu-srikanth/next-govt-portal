import { JobNotification, PossibleDuplicate } from '../types/job.types';
import { toIsoDate } from '../utils/dates';

/** Words that differ between two write-ups of the same notice. */
const FILLER = /\b(recruitment|notification|vacancy|vacancies|posts?|apply|online|offline|application|advt|advertisement|latest|out|for|of|the|in|and)\b/g;

function normTitle(value?: string): string {
  return (value || '')
    .toLowerCase()
    .replace(/\b[\d,]+\+?\s*(posts?|vacanc(y|ies))\b/g, ' ')
    .replace(/[^a-z0-9ऀ-ൿ]+/g, ' ')
    .replace(FILLER, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normOrg(value?: string): string {
  return (value || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9ऀ-ൿ]+/g, ' ')
    .replace(/\b(the|of|ltd|limited)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A comparable form of a link. Bare homepages are ignored: many notices share them. */
export function normUrl(value?: string): string {
  if (!value) return '';
  try {
    const u = new URL(value);
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid)/i.test(key)) u.searchParams.delete(key);
    }
    u.searchParams.sort();
    const path = u.pathname.replace(/\/+$/, '');
    const query = u.searchParams.toString();
    if ((!path || /^\/(index|home)(\.\w+)?$/i.test(path)) && !query) return '';
    return `${u.hostname.replace(/^www\./, '').toLowerCase()}${path}${query ? `?${query}` : ''}`;
  } catch {
    return '';
  }
}

interface Keys {
  title: string;
  words: Set<string>;
  org: string;
  apply: string;
  pdf: string;
  date: string;
  /** States of the posting (sorted, "all india" dropped) */
  states: string;
  /** District / job location */
  place: string;
  vacancies: number;
}

const normPlace = (value?: string) =>
  (value || '')
    .toLowerCase()
    .replace(/\b(district|dist|city|town|mandal|taluk|tehsil|zone|division)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Same title in two states / districts, or with different post counts, is two separate notices. */
function placeClash(a: Keys, b: Keys): string | null {
  if (a.states && b.states && a.states !== b.states) return 'different state';
  if (a.place && b.place && a.place !== b.place && !a.place.includes(b.place) && !b.place.includes(a.place)) return 'different district / location';
  if (a.vacancies > 0 && b.vacancies > 0 && a.vacancies !== b.vacancies) return 'different number of posts';
  return null;
}

export function duplicateKeys(job: Partial<JobNotification>): Keys {
  const title = normTitle(job.title);
  return {
    title,
    words: new Set(title.split(' ').filter(Boolean)),
    org: normOrg(job.organization),
    apply: normUrl(job.officialApplyUrl),
    pdf: normUrl(job.officialNotificationPdf || job.notificationPdfUrl),
    date: toIsoDate(job.lastDateToApply),
    states: (Array.isArray(job.state) ? job.state : job.state ? [String(job.state)] : [])
      .map((x) => normPlace(x))
      .filter((x) => x && x !== 'all india' && x !== 'india')
      .sort()
      .join(','),
    place: normPlace(job.district || job.jobLocation),
    vacancies: Number(job.totalVacancies) || 0
  };
}

const keyCache = new WeakMap<object, Keys>();

/** duplicateKeys of a stored job, worked out once per loaded job (saved jobs are replaced, not changed in place). */
export function storedKeys(job: JobNotification): Keys {
  let keys = keyCache.get(job);
  if (!keys) keyCache.set(job, (keys = duplicateKeys(job)));
  return keys;
}

type Index = Map<string, number[]>;
const indexCache = new WeakMap<readonly JobNotification[], Index>();

/** Two jobs can only match when they share the organization, the apply link or the PDF (see compareJobs). */
const sharedFacts = (k: Keys) => [k.org && `o:${k.org}`, k.apply && `a:${k.apply}`, k.pdf && `p:${k.pdf}`].filter(Boolean) as string[];

/** Jobs worth comparing, in list order. The lookup table is kept for the shared (frozen) list only. */
function candidates(keys: Keys, all: readonly JobNotification[]): readonly JobNotification[] {
  if (!Object.isFrozen(all)) return all;
  let index = indexCache.get(all);
  if (!index) {
    index = new Map();
    for (let i = 0; i < all.length; i++) {
      for (const fact of sharedFacts(storedKeys(all[i]))) {
        const list = index.get(fact);
        if (list) list.push(i);
        else index.set(fact, [i]);
      }
    }
    indexCache.set(all, index);
  }
  const found = new Set<number>();
  for (const fact of sharedFacts(keys)) for (const i of index.get(fact) || []) found.add(i);
  return [...found].sort((a, b) => a - b).map((i) => all[i]);
}

function similarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared++;
  return shared / (a.size + b.size - shared);
}

/**
 * 'exact'    = the same notice: no second record is created.
 * 'possible' = looks alike: both are kept and the admin is warned.
 */
export function compareJobs(a: Keys, b: Keys): { level: 'exact' | 'possible' | 'none'; reasons: string[] } {
  const title = Boolean(a.title) && a.title === b.title;
  const org = Boolean(a.org) && a.org === b.org;
  const apply = Boolean(a.apply) && a.apply === b.apply;
  const pdf = Boolean(a.pdf) && a.pdf === b.pdf;
  const date = Boolean(a.date) && a.date === b.date;
  const datesClash = Boolean(a.date && b.date) && !date;

  const reasons = [
    title && 'same title',
    org && 'same organization',
    pdf && 'same notification PDF',
    apply && 'same apply link',
    date && 'same last date'
  ].filter(Boolean) as string[];

  const clash = placeClash(a, b);
  if (clash) {
    // Same notice PDF split by state / district (or by post count): keep both, just mention it.
    if (!(pdf || (title && org))) return { level: 'none', reasons: [] };
    return { level: 'possible', reasons: [...reasons, `but ${clash}`] };
  }

  if (title && org && !datesClash && (date || pdf)) return { level: 'exact', reasons };

  const alike = similarity(a.words, b.words) >= 0.6;
  const possible = pdf || (title && org) || (apply && (title || (org && (date || alike)))) || (org && date && alike);
  if (!possible) return { level: 'none', reasons: [] };
  if (!title && alike) reasons.push('similar title');
  return { level: 'possible', reasons };
}

export function findPossibleDuplicates(job: JobNotification, all: readonly JobNotification[], max = 5): PossibleDuplicate[] {
  const keys = duplicateKeys(job);
  const found: PossibleDuplicate[] = [];
  for (const other of candidates(keys, all)) {
    if (other.id === job.id) continue;
    const match = compareJobs(keys, storedKeys(other));
    if (match.level === 'none') continue;
    found.push({
      id: other.id,
      title: other.title,
      approvalStatus: other.approvalStatus || 'approved',
      origin: other.origin || 'manual',
      reasons: match.reasons
    });
    if (found.length >= max) break;
  }
  return found;
}
