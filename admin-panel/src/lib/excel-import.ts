/**
 * Bulk update from Excel: reads a workbook downloaded with "Download Excel" (and edited),
 * compares it with the jobs as they are now and lists only what really changed.
 *
 * Tabs read, the friendly tabs winning over "All columns" when both changed the same field:
 *   Summary, Vacancies, Important dates, Fees, Age relaxation, Selection process, How to apply, FAQs,
 *   Exam updates, SEO, All columns.  "All fields (key-value)" is only for reading and is ignored.
 * Rows are matched by the job's Id. Deleting every row of a job in a detail tab does not clear the list
 * (that is treated as "not edited"); to clear a list, empty its cell on the "All columns" tab.
 */
type Row = Record<string, unknown>;
type Cell = string | number | boolean | Date | null | undefined;
export interface SheetIn {
  sheet: string;
  data: Cell[][];
}

export interface FieldChange {
  field: string;
  before: unknown;
  after: unknown;
}
export interface JobPlan {
  id: string;
  title: string;
  approvalStatus: string;
  changes: FieldChange[];
  patch: Row;
  /** Status and remark from a "Fill Log" tab, when the file has one. */
  logStatus?: string;
  logNote?: string;
  /** Selected by default: everything except rows the log marks flagged, duplicate or skipped. */
  selected: boolean;
}
export interface ImportPlan {
  jobs: JobPlan[];
  unchanged: number;
  unknownIds: string[];
  tabsUsed: string[];
  problems: string[];
}

/** Never written from a file: the server owns these. */
const READ_ONLY = new Set([
  'id', 'no', 'approvalStatus', 'approvedBy', 'approvedAt', 'submittedBy', 'submittedAt', 'rejectionReason',
  'publishedSnapshot', 'ingest', 'origin', 'viewsCount', 'views', 'sourceHistory', 'possibleDuplicates', 'quality',
  'qualityScore', 'qualityBlocking', 'qualityWarnings', 'hasLiveVersion', 'canonicalUrl', 'lastUpdated', 'structuredData',
  'links', 'relatedJobs', 'isNew', 'salaryNum', 'websitePage', 'jobId', 'jobTitle', 'confirmDuplicate', 'publishNow', 'saveAsDraft'
]);
const NUMBERS = new Set(['totalVacancies', 'minAge', 'maxAge']);
const TEXT_LISTS = new Set(['postNames', 'qualifications', 'state', 'selectionProcess', 'howToApply']);
const BOOLEANS = new Set(['isWalkIn', 'isFeatured', 'noIndex']);
const JSON_FIELDS = new Set(['vacancyDetails', 'importantDates', 'feeDetails', 'ageRelaxation', 'faqs', 'eligibilityCriteria', 'seo', 'marketing', 'updates']);
const CUT = '…(cut: Excel cell limit)';

const CHILD_TABS: Record<string, { field: string; textOnly?: boolean }> = {
  vacancies: { field: 'vacancyDetails' },
  'important dates': { field: 'importantDates' },
  fees: { field: 'feeDetails' },
  'age relaxation': { field: 'ageRelaxation' },
  'selection process': { field: 'selectionProcess', textOnly: true },
  'how to apply': { field: 'howToApply', textOnly: true },
  faqs: { field: 'faqs' }
};
/** Columns of detail tabs that the website works out itself. */
const CHILD_SKIP = new Set(['jobId', 'jobTitle', 'no', 'isPassed']);
const UPDATE_LABELS: Record<string, string> = {
  'admit card': 'admitCard', 'answer key': 'answerKey', result: 'result', syllabus: 'syllabus', interview: 'interview'
};

/** "Last Date To Apply" -> lastDateToApply */
export function keyOf(header: string): string {
  const words = String(header ?? '').trim().split(/[\s_]+/).filter(Boolean);
  return words.map((w, i) => (i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1))).join('');
}

function text(v: Cell): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return String(v).trim();
}

/** Turns a cell back into the field's kind of value; undefined means "leave as it is". */
function parse(field: string, v: Cell, current: unknown): unknown {
  const s = text(v);
  if (s.endsWith(CUT)) return undefined; // the download cut this cell: never write the cut text back
  if (s === '') return isEmpty(current) ? undefined : null;
  // Lists are shown joined with ", ": unchanged text keeps the list as it is (items may contain commas)
  if (isTextList(current) && s === (current as unknown[]).join(', ')) return current;
  if (NUMBERS.has(field) || typeof current === 'number') {
    const n = Number(s.replace(/,/g, ''));
    return Number.isFinite(n) ? n : s;
  }
  if (BOOLEANS.has(field) || typeof current === 'boolean') return /^(yes|true|1|y)$/i.test(s);
  if (JSON_FIELDS.has(field) || (current && typeof current === 'object' && !isTextList(current))) {
    try {
      return JSON.parse(s);
    } catch {
      throw new Error(`${field}: not valid JSON`);
    }
  }
  if (TEXT_LISTS.has(field) || isTextList(current)) {
    if (s.startsWith('[')) {
      try {
        const arr = JSON.parse(s);
        if (Array.isArray(arr)) return arr.map(String);
      } catch {
        // plain text after all
      }
    }
    return s.split(/\s*,\s*/).filter(Boolean);
  }
  return s;
}

const isTextList = (v: unknown) => Array.isArray(v) && v.every((x) => x === null || typeof x !== 'object');

function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined || v === '') return true;
  if (Array.isArray(v)) return v.every(isEmpty);
  if (typeof v === 'object') return Object.values(v as Row).every(isEmpty);
  return false;
}

/** Same value? Ignores empty parts, key order and number-vs-text. */
function canon(v: unknown): unknown {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (Array.isArray(v)) {
    const arr = v.map(canon).filter((x) => x !== undefined);
    return arr.length ? arr : undefined;
  }
  if (v && typeof v === 'object') {
    const out: Row = {};
    for (const k of Object.keys(v as Row).sort()) {
      if (k === 'isPassed') continue; // worked out by the website
      const c = canon((v as Row)[k]);
      if (c !== undefined) out[k] = c;
    }
    return Object.keys(out).length ? out : undefined;
  }
  if (v === null || v === undefined) return undefined;
  const s = String(v).trim().replace(/\s+/g, ' ');
  return s === '' ? undefined : s;
}
export const same = (a: unknown, b: unknown) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

function tableOf(sheet: SheetIn): { keys: string[]; rows: Cell[][] } {
  const [head = [], ...rows] = sheet.data;
  return { keys: head.map((h) => keyOf(text(h))), rows: rows.filter((r) => r.some((c) => text(c) !== '')) };
}

/** Works out the changes; nothing is saved here. */
export function planImport(sheets: SheetIn[], current: Row[]): ImportPlan {
  const byId = new Map(current.map((j) => [String(j.id), j]));
  const tab = (name: string) => sheets.find((s) => s.sheet.trim().toLowerCase() === name);
  const problems: string[] = [];
  const tabsUsed: string[] = [];
  const unknown = new Set<string>();
  // Two layers per job: values from "All columns", then the friendly tabs on top
  const fromAll = new Map<string, Row>();
  const fromTabs = new Map<string, Row>();
  const put = (layer: Map<string, Row>, id: string, field: string, value: unknown) => {
    if (!byId.has(id)) {
      if (id) unknown.add(id);
      return;
    }
    if (READ_ONLY.has(field) || value === undefined) return;
    const o = layer.get(id) ?? {};
    o[field] = value;
    layer.set(id, o);
  };
  const safeParse = (id: string, field: string, v: Cell, cur: unknown) => {
    try {
      return parse(field, v, cur);
    } catch (e) {
      problems.push(`Job ${id}: ${e instanceof Error ? e.message : 'unreadable value'} (left as it is)`);
      return undefined;
    }
  };

  // All columns: one row per job, every field
  const all = tab('all columns');
  if (all) {
    tabsUsed.push(all.sheet);
    const { keys, rows } = tableOf(all);
    const idAt = keys.indexOf('id');
    if (idAt < 0) problems.push('"All columns" has no Id column: tab skipped');
    else
      for (const r of rows) {
        const id = text(r[idAt]);
        const job = byId.get(id);
        if (!job) {
          if (id) unknown.add(id);
          continue;
        }
        keys.forEach((k, i) => {
          if (!k || READ_ONLY.has(k) || k === 'slug') return;
          put(fromAll, id, k, safeParse(id, k, r[i], job[k]));
        });
      }
  }

  // Summary: the main fields; age limit and salary are shown worked out, so only a real edit counts
  const summary = tab('summary');
  if (summary) {
    tabsUsed.push(summary.sheet);
    const { keys, rows } = tableOf(summary);
    const idAt = keys.indexOf('id');
    for (const r of rows) {
      const id = text(r[idAt]);
      const job = byId.get(id);
      if (!job) {
        if (id) unknown.add(id);
        continue;
      }
      keys.forEach((k, i) => {
        if (!k || READ_ONLY.has(k)) return;
        if (k === 'ageLimit') {
          const shown = job.ageLimit ?? [job.minAge, job.maxAge].filter((x) => x !== undefined && x !== null).join(' - ');
          if (!same(text(r[i]), shown)) put(fromTabs, id, 'ageLimit', text(r[i]) || null);
          return;
        }
        if (k === 'salary') {
          const shown = job.salary ?? job.salaryDisplay;
          if (!same(text(r[i]), shown)) {
            put(fromTabs, id, 'salary', text(r[i]) || null);
            put(fromTabs, id, 'salaryDisplay', text(r[i]) || null);
          }
          return;
        }
        put(fromTabs, id, k, safeParse(id, k, r[i], job[k]));
      });
    }
  }

  // Detail tabs: rebuild each job's list from its rows (in "No" order)
  for (const [name, spec] of Object.entries(CHILD_TABS)) {
    const t = tab(name);
    if (!t) continue;
    tabsUsed.push(t.sheet);
    const { keys, rows } = tableOf(t);
    const idAt = keys.indexOf('jobId');
    const noAt = keys.indexOf('no');
    const lists = new Map<string, { no: number; item: unknown }[]>();
    rows.forEach((r, n) => {
      const id = text(r[idAt]);
      if (!byId.has(id)) {
        if (id) unknown.add(id);
        return;
      }
      let item: unknown;
      if (spec.textOnly) {
        item = text(r[keys.indexOf('value')]);
        if (item === '') return;
      } else {
        const o: Row = {};
        keys.forEach((k, i) => {
          if (!k || CHILD_SKIP.has(k)) return;
          const s = text(r[i]);
          if (s === '') return;
          o[k] = k === 'vacancies' && /^\d[\d,]*$/.test(s) ? Number(s.replace(/,/g, '')) : s;
        });
        if (!Object.keys(o).length) return;
        item = o;
      }
      const no = Number(text(r[noAt]));
      const list = lists.get(id) ?? [];
      list.push({ no: Number.isFinite(no) && no > 0 ? no : 100000 + n, item });
      lists.set(id, list);
    });
    for (const [id, list] of lists) {
      const items = list.sort((a, b) => a.no - b.no).map((x) => x.item);
      put(fromTabs, id, spec.field, items);
    }
  }

  // SEO tab: merged onto the job's SEO settings
  const seoTab = tab('seo');
  if (seoTab) {
    tabsUsed.push(seoTab.sheet);
    const { keys, rows } = tableOf(seoTab);
    const idAt = keys.indexOf('jobId');
    for (const r of rows) {
      const id = text(r[idAt]);
      const job = byId.get(id);
      if (!job) {
        if (id) unknown.add(id);
        continue;
      }
      const base = { ...((fromAll.get(id)?.seo as Row) ?? (job.seo as Row) ?? {}) };
      const cur = (job.seo as Row) ?? {};
      let changed = false;
      keys.forEach((k, i) => {
        if (!k || ['jobId', 'jobTitle', 'canonicalUrl'].includes(k)) return;
        if (k === 'slug') {
          if (text(r[i]) && !same(text(r[i]), job.slug)) put(fromTabs, id, 'slug', text(r[i]));
          return;
        }
        const curKeywords = Array.isArray(cur.keywords) ? (cur.keywords as string[]).join(', ') : '';
        const v = k === 'keywords' ? (!text(r[i]) ? null : text(r[i]) === curKeywords ? cur.keywords : text(r[i]).split(/\s*,\s*/).filter(Boolean)) : k === 'noIndex' ? /^(yes|true|1)$/i.test(text(r[i])) : text(r[i]) || null;
        if (k === 'noIndex' && !cur.noIndex && v === false) return;
        if (!same(v, cur[k])) {
          base[k] = v;
          changed = true;
        }
      });
      if (changed) put(fromTabs, id, 'seo', base);
    }
  }

  // Exam updates tab: one row per job and kind
  const upd = tab('exam updates');
  if (upd) {
    tabsUsed.push(upd.sheet);
    const { keys, rows } = tableOf(upd);
    const col = (k: string, r: Cell[]) => text(r[keys.indexOf(k)]);
    const merged = new Map<string, Row>();
    for (const r of rows) {
      const id = col('jobId', r);
      const job = byId.get(id);
      const kind = UPDATE_LABELS[col('update', r).toLowerCase()];
      if (!job || !kind) {
        if (id && !job) unknown.add(id);
        continue;
      }
      const status = col('status', r).toLowerCase().replace(/[\s-]+/g, '_');
      const cur = ((job.updates as Row) ?? {})[kind] as Row | undefined;
      const next = status === 'not_set' || status === '' ? undefined : { status, url: col('url', r) || undefined, date: col('date', r) || undefined, note: col('note', r) || undefined };
      if (same(next, cur)) continue;
      const all2 = merged.get(id) ?? { ...((job.updates as Row) ?? {}) };
      if (next) all2[kind] = next;
      else delete all2[kind];
      merged.set(id, all2);
    }
    for (const [id, u] of merged) put(fromTabs, id, 'updates', u);
  }

  // Fill Log (added by whoever edited the file): status and remarks per job
  const log = new Map<string, { status: string; note: string }>();
  const logTab = tab('fill log');
  if (logTab) {
    const { keys, rows } = tableOf(logTab);
    const idAt = keys.indexOf('id');
    const st = keys.findIndex((k) => /status/i.test(k));
    const fl = keys.findIndex((k) => /flag|action/i.test(k));
    for (const r of rows) log.set(text(r[idAt]), { status: text(r[st]), note: fl >= 0 ? text(r[fl]) : '' });
  }

  const jobs: JobPlan[] = [];
  let unchanged = 0;
  for (const job of current) {
    const id = String(job.id);
    const a = fromAll.get(id) ?? {};
    const t = fromTabs.get(id) ?? {};
    const changes: FieldChange[] = [];
    const patch: Row = {};
    for (const field of new Set([...Object.keys(a), ...Object.keys(t)])) {
      if (READ_ONLY.has(field)) continue;
      const before = job[field];
      // A friendly tab's edit wins; otherwise the "All columns" value
      const after = field in t && !same(t[field], before) ? t[field] : a[field];
      if (after === undefined || same(after, before)) continue;
      patch[field] = after;
      changes.push({ field, before, after });
    }
    if (!changes.length) {
      if (fromAll.has(id) || fromTabs.has(id)) unchanged++;
      continue;
    }
    const l = log.get(id);
    jobs.push({
      id,
      title: String(job.title ?? ''),
      approvalStatus: String(job.approvalStatus ?? ''),
      changes,
      patch,
      logStatus: l?.status,
      logNote: l?.note,
      selected: !/flagged|do not publish|duplicate|skipped/i.test(l?.status ?? '')
    });
  }
  return { jobs, unchanged, unknownIds: [...unknown], tabsUsed, problems };
}

/** Short text of a value for the preview table. */
export function preview(v: unknown, max = 140): string {
  if (v === null || v === undefined || v === '') return '(empty)';
  let s: string;
  if (Array.isArray(v) && isTextList(v)) s = v.join(', ');
  else if (Array.isArray(v)) s = `${v.length} item${v.length === 1 ? '' : 's'}: ${v.map((x) => (x && typeof x === 'object' ? Object.values(x as Row).filter((y) => typeof y !== 'object').slice(0, 2).join(' – ') : String(x))).join(' | ')}`;
  else if (typeof v === 'object') s = Object.entries(v as Row).filter(([, y]) => !isEmpty(y)).map(([k, y]) => `${k}: ${typeof y === 'object' ? JSON.stringify(y) : y}`).join('; ');
  else s = String(v);
  s = s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max)}…` : s;
}
