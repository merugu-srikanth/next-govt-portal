import { JobNotification, UpdateKind } from '../types/job.types';

/**
 * Site search over published notifications.
 * Every meaningful word of the query must appear somewhere in the job (any order),
 * so "Deputy Registrar", "registrar IIT" and "IIT deputy registrar 2026" all find the same notice.
 * Words like "admit card", "result", "answer key", "syllabus" pick the exam update of a job.
 */

const norm = (s: unknown): string =>
  String(s ?? '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Phrases that name an exam update; longest first so "answer key" wins over "key". */
const KIND_WORDS: [string, UpdateKind][] = [
  ['admit cards', 'admitCard'],
  ['admit card', 'admitCard'],
  ['hall tickets', 'admitCard'],
  ['hall ticket', 'admitCard'],
  ['call letter', 'admitCard'],
  ['answer keys', 'answerKey'],
  ['answer key', 'answerKey'],
  ['merit list', 'result'],
  ['results', 'result'],
  ['result', 'result'],
  ['exam pattern', 'syllabus'],
  ['syllabus', 'syllabus'],
  ['interview', 'interview']
];

/** Words that say nothing about which notice is wanted. */
const FILLER = new Set([
  'job', 'jobs', 'vacancy', 'vacancies', 'post', 'posts', 'notification', 'notifications', 'recruitment', 'recruitments',
  'govt', 'government', 'sarkari', 'naukri', 'latest', 'new', 'apply', 'online', 'offline', 'form', 'for', 'in', 'of',
  'the', 'and', 'a', 'an', 'to', 'at', 'on', 'with', 'download', 'out', 'released', 'release', 'date', 'dates', 'link'
]);

export interface ParsedQuery {
  phrase: string;
  /** Must all match. */
  required: string[];
  /** Only raise the score. */
  optional: string[];
  kinds: UpdateKind[];
}

export function parseQuery(raw: string): ParsedQuery {
  let text = ` ${norm(raw)} `;
  const kinds: UpdateKind[] = [];
  for (const [words, kind] of KIND_WORDS) {
    if (text.includes(` ${words} `)) {
      if (!kinds.includes(kind)) kinds.push(kind);
      text = text.split(` ${words} `).join(' ');
    }
  }
  const tokens = text.split(' ').filter(Boolean);
  const required = [...new Set(tokens.filter((t) => !FILLER.has(t)))];
  const optional = [...new Set(tokens.filter((t) => FILLER.has(t)))];
  return { phrase: norm(raw), required, optional, kinds };
}

interface Field {
  text: string;
  words: string[];
  weight: number;
}

/** "Indian Institute of Technology (Indian School of Mines)" -> "iit iism": the short names people type. */
const SMALL = new Set(['of', 'and', 'the', 'for', 'in', 'at', 'on', 'a', 'an']);
function acronyms(name: unknown): string {
  return String(name ?? '')
    .split(/[(),\/|;:-]+/)
    .map((part) => norm(part).split(' ').filter((w) => w && !SMALL.has(w)))
    .filter((ws) => ws.length >= 2)
    .map((ws) => ws.map((w) => w[0]).join(''))
    .join(' ');
}

function fieldsOf(j: JobNotification): Field[] {
  const f = (value: unknown, weight: number): Field => {
    const text = norm(Array.isArray(value) ? value.join(' ') : value);
    return { text, words: text.split(' ').filter(Boolean), weight };
  };
  return [
    f(j.title, 10),
    f(j.postNames, 8),
    f(j.orgAbbreviation, 8),
    f(j.cadreTag, 6),
    f(j.organization, 6),
    f(acronyms(j.organization), 6),
    f(j.department, 4),
    f([...(j.state || []), j.district, j.jobLocation], 3),
    f(j.qualifications, 2),
    f(j.slug, 2),
    f(j.overview, 1)
  ];
}

/** Weight of the best field where the word appears (whole word, word start, or inside a long word). */
function wordScore(token: string, fields: Field[]): number {
  const stem = token.length > 3 && token.endsWith('s') ? token.slice(0, -1) : token;
  let best = 0;
  for (const field of fields) {
    if (!field.text) continue;
    let s = 0;
    if (field.words.some((w) => w === token || w === stem)) s = field.weight;
    else if (field.words.some((w) => w.startsWith(stem))) s = field.weight * 0.8;
    // "ssccgl" for "SSC CGL", "iitkanpur" for "IIT Kanpur"
    else if (token.length >= 4 && field.text.replace(/ /g, '').includes(token)) s = field.weight * 0.6;
    if (s > best) best = s;
  }
  return best;
}

export function hasUpdate(j: JobNotification, kind: UpdateKind): boolean {
  const s = j.updates?.[kind]?.status;
  return s === 'released' || s === 'not_released';
}

/** 0 = not a match. */
export function scoreJob(j: JobNotification, q: ParsedQuery, requireKinds: boolean): number {
  if (requireKinds && q.kinds.length && !q.kinds.some((k) => hasUpdate(j, k))) return 0;
  const fields = fieldsOf(j);
  let score = 0;
  for (const t of q.required) {
    const s = wordScore(t, fields);
    if (!s) return 0;
    score += s;
  }
  for (const t of q.optional) score += wordScore(t, fields) * 0.2;
  if (!q.required.length && !q.kinds.length) return 0;
  const [title, posts] = fields;
  if (q.phrase && title.text.includes(q.phrase)) score += 30;
  else if (q.phrase && posts.text.includes(q.phrase)) score += 20;
  if (q.kinds.some((k) => j.updates?.[k]?.status === 'released')) score += 15;
  if (j.status !== 'Closed') score += 2;
  return score;
}

/** Matching jobs, best first (newest first on equal score). Falls back to ignoring the update word when nothing has it. */
export function searchJobs(jobs: JobNotification[], raw: string, addedAt: (j: JobNotification) => string): JobNotification[] {
  const q = parseQuery(raw);
  const run = (requireKinds: boolean) =>
    jobs
      .map((j) => ({ j, s: scoreJob(j, q, requireKinds) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || addedAt(b.j).localeCompare(addedAt(a.j)))
      .map((x) => x.j);
  const strict = run(true);
  return strict.length || !q.kinds.length || !q.required.length ? strict : run(false);
}
