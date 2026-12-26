import { JobNotification } from '../types/job.types';
import { AiRevisionModel } from '../models/ai-revision.model';

/** One SEO rule from the review steps (STEP 4) and whether the job passes it. */
export interface SeoCheck {
  /** 0-100: share of the SEO rules that pass. */
  score: number;
  missing: string[];
}

/** Which of the long text fields were humanised (an applied "Humanize" revision). */
export interface HumaniseCheck {
  done: number;
  total: number;
  /** Text fields that have content but were not humanised yet. */
  pending: string[];
}

const textOf = (v?: string) => String(v || '').replace(/<[^>]*>|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const has = (haystack: string | undefined, needle: string) => Boolean(needle) && textOf(haystack).toLowerCase().includes(needle.toLowerCase());

/** SEO completeness, same rules as the review prompt: title, description, focus keyword, keywords, social, FAQs. */
export function checkSeo(job: Partial<JobNotification>): SeoCheck {
  const seo = job.seo || {};
  const title = textOf(seo.metaTitle);
  const desc = textOf(seo.metaDescription);
  const focus = textOf(job.marketing?.focusKeyword);
  const keywords = (seo.keywords || []).filter((k) => String(k).trim());
  const rules: [boolean, string][] = [
    [title.length >= 20 && title.length <= 60, title ? `Meta title is ${title.length} characters (20-60)` : 'Meta title missing'],
    [desc.length >= 140 && desc.length <= 160, desc ? `Meta description is ${desc.length} characters (140-160)` : 'Meta description missing'],
    [Boolean(focus), 'Focus keyword missing'],
    [Boolean(focus) && has(title, focus), 'Focus keyword not in meta title'],
    [Boolean(focus) && has(desc, focus), 'Focus keyword not in meta description'],
    [keywords.length >= 5 && keywords.length <= 8, `${keywords.length} keywords (need 5-8)`],
    [Boolean(textOf(seo.ogTitle)), 'Social title missing'],
    [Boolean(textOf(seo.ogDescription)), 'Social description missing'],
    [!seo.noIndex, 'Hidden from search engines (noindex)'],
    [(job.faqs || []).filter((f) => textOf(f?.question) && textOf(f?.answer)).length >= 5, `${(job.faqs || []).length} FAQs (need 5)`],
  ];
  const missing = rules.filter(([ok]) => !ok).map(([, why]) => why);
  return { score: Math.round(((rules.length - missing.length) / rules.length) * 100), missing };
}

/** done = every SEO rule passes, todo = something is missing, or one exact score ("80"). */
export function matchesSeo(job: Partial<JobNotification>, wanted: string): boolean {
  const { score } = checkSeo(job);
  if (wanted === 'done') return score === 100;
  if (wanted === 'todo') return score < 100;
  return score === Number(wanted);
}

const HUMANISE_FIELDS: [keyof JobNotification, string][] = [
  ['overview', 'Short summary'],
  ['descriptionHtml', 'Full description'],
  ['noteHtml', 'Important note'],
];

/** Index of jobId -> fields with an applied Humanize revision (read once per list). */
export function humanisedIndex(): Map<string, Set<string>> {
  const index = new Map<string, Set<string>>();
  for (const r of AiRevisionModel.allApplied('humanize')) {
    if (!index.has(r.jobId)) index.set(r.jobId, new Set());
    index.get(r.jobId)!.add(r.field);
  }
  return index;
}

export function checkHumanised(job: Partial<JobNotification>, index: Map<string, Set<string>>): HumaniseCheck {
  const done = index.get(String(job.id)) || new Set<string>();
  const filled = HUMANISE_FIELDS.filter(([key]) => textOf(job[key] as string | undefined));
  const pending = filled.filter(([key]) => !done.has(String(key))).map(([, label]) => label);
  return { done: filled.length - pending.length, total: filled.length, pending };
}
