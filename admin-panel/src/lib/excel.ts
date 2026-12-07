/**
 * Excel downloads for the admin. One workbook, one tab per kind of data, nothing left out:
 * every field also appears on the "All fields (key-value)" tab.
 */
type Row = Record<string, unknown>;
export interface SheetSpec {
  name: string;
  rows: Row[];
}

const MAX_CELL = 32000; // Excel's limit is 32,767 characters per cell

/** A readable cell value: text, number, yes/no; lists and objects as JSON. */
function cellValue(v: unknown): string | number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : String(v);
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  let s: string;
  if (typeof v === 'string') s = v;
  else if (Array.isArray(v) && v.every((x) => x === null || ['string', 'number', 'boolean'].includes(typeof x))) s = v.join(', ');
  else s = JSON.stringify(v);
  return s.length > MAX_CELL ? `${s.slice(0, MAX_CELL)} …(cut: Excel cell limit)` : s;
}

/** Every value with its full path, e.g. seo.metaTitle or vacancyDetails[2].post. */
export function flatten(value: unknown, path = '', out: [string, unknown][] = []): [string, unknown][] {
  if (Array.isArray(value)) {
    if (value.length === 0) out.push([path, '']);
    else if (value.every((x) => x === null || typeof x !== 'object')) out.push([path, value]);
    else value.forEach((item, i) => flatten(item, `${path}[${i + 1}]`, out));
  } else if (value && typeof value === 'object') {
    const entries = Object.entries(value as Row);
    if (entries.length === 0) out.push([path, '']);
    for (const [k, v] of entries) flatten(v, path ? `${path}.${k}` : k, out);
  } else {
    out.push([path, value]);
  }
  return out;
}

/** Columns in first-seen order across all rows. */
function columnsOf(rows: Row[]): string[] {
  const seen = new Set<string>();
  for (const r of rows) for (const k of Object.keys(r)) seen.add(k);
  return [...seen];
}

const label = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_.]/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());

/** Excel tab names: max 31 characters, no []:*?/\ and unique. */
function tabName(name: string, used: Set<string>): string {
  let base = name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31) || 'Sheet';
  let n = 2;
  while (used.has(base.toLowerCase())) base = `${name.slice(0, 27)} (${n++})`;
  used.add(base.toLowerCase());
  return base;
}

/** The sheets in write-excel-file's format: bold header row and sensible column widths. (Its frozen-row option makes files Excel has to repair, so it is not used.) */
export function buildWorkbook(sheets: SheetSpec[]) {
  const used = new Set<string>();
  return sheets.map(({ name, rows: given }) => {
    let rows = given;
    const cols = columnsOf(rows);
    if (rows.length && !cols.length) rows = [];
    const header = cols.map((c) => ({ value: label(c), fontWeight: 'bold' as const, backgroundColor: '#E8EEF9' }));
    const data = rows.length
      ? rows.map((r) => cols.map((c) => {
          const v = cellValue(r[c]);
          return v === null ? null : { value: v, wrap: typeof v === 'string' && v.length > 60 };
        }))
      : [[{ value: 'No data' }]];
    return {
      sheet: tabName(name, used),
      data: rows.length ? [header, ...data] : data,
      columns: (rows.length ? cols : ['x']).map((c) => {
        const longest = Math.max(label(c).length, ...rows.slice(0, 200).map((r) => String(cellValue(r[c]) ?? '').length));
        return { width: Math.min(60, Math.max(10, longest + 2)) };
      })
    };
  });
}

export async function downloadWorkbook(fileName: string, sheets: SheetSpec[]): Promise<void> {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const out = buildWorkbook(sheets);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await writeXlsxFile(out as any).toFile(`${fileName}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

/** Tab with every field of every record as Key / Value rows. */
export function keyValueSheet(records: Row[], idKey: string, titleKey: string, name = 'All fields (key-value)'): SheetSpec {
  const rows: Row[] = [];
  for (const r of records) {
    for (const [key, value] of flatten(r)) rows.push({ id: r[idKey], title: r[titleKey], key, value });
  }
  return { name, rows };
}

/** Tab with one row per record and one column per field (nested values as JSON). */
export function allColumnsSheet(records: Row[], name = 'All columns'): SheetSpec {
  return { name, rows: records };
}

/** Rows of a list field of each job (vacancies, dates...), with the job's id and title in front. */
function childRows(jobs: Row[], key: string): Row[] {
  const rows: Row[] = [];
  for (const j of jobs) {
    const list = j[key];
    if (!Array.isArray(list)) continue;
    list.forEach((item, i) =>
      rows.push({ jobId: j.id, jobTitle: j.title, no: i + 1, ...(item && typeof item === 'object' ? (item as Row) : { value: item }) })
    );
  }
  return rows;
}

/** First tab of every job download: how to edit the file and upload it back. */
const howToUpdateSheet: SheetSpec = {
  name: 'How to update',
  rows: [
    'Edit the cells you want to change, save the file, then click "Update from Excel" in the admin panel (Jobs, Review Queue, AI Inbox or Exam updates).',
    'You see every job and field that changes before anything is saved. Untick any job you do not want.',
    'Saved edits go to the Review Queue. A live job stays online in its approved form until the edit is approved (admins can choose to publish straight away).',
    'Keep the Id / Job Id columns as they are: rows are matched by Id. Do not rename tabs or column headings.',
    'Summary, SEO and Exam updates: one row per job. Lists such as Post Names: separate items with a comma and a space.',
    'Vacancies, Important dates, Fees, Age relaxation, Selection process, How to apply, FAQs: one row per item. Add a row (same Job Id, next No) to add an item; edit or delete rows to change the list.',
    'To empty a whole list, clear its cell on the "All columns" tab. Deleting all rows of a job in a detail tab is treated as "not edited".',
    'All columns: one row per job, lists of items as JSON. If you edit the same field on a detail tab too, the detail tab wins.',
    'Not read back: All fields (key-value), Possible duplicates, quality, views, approval and other system columns.'
  ].map((step, i) => ({ step: i + 1, howTo: step }))
};

const UPDATE_KEYS = ['admitCard', 'answerKey', 'result', 'syllabus', 'interview'];

/** The complete workbook for jobs: summary first, then one tab per detail table. */
export function jobSheets(jobs: Row[]): SheetSpec[] {
  const pick = (j: Row, path: string) => path.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Row)[k] : undefined), j);
  const summary = jobs.map((j, i) => ({
    no: i + 1,
    id: j.id,
    title: j.title,
    organization: j.organization,
    department: j.department,
    state: j.state,
    status: j.status,
    approvalStatus: j.approvalStatus,
    totalVacancies: j.totalVacancies,
    postNames: j.postNames,
    qualifications: j.qualifications,
    ageLimit: j.ageLimit ?? [j.minAge, j.maxAge].filter((x) => x !== undefined && x !== null).join(' - '),
    salary: j.salary ?? j.salaryDisplay,
    applicationFee: j.applicationFee,
    notificationDate: j.notificationDate,
    applyStartDate: j.applyStartDate,
    lastDateToApply: j.lastDateToApply,
    examDate: j.examDate,
    officialApplyUrl: j.officialApplyUrl,
    officialNotificationPdf: j.officialNotificationPdf,
    officialWebsite: j.officialWebsite,
    websitePage: j.slug ? `https://govtcareeralerts.com/jobs/${j.slug}` : '',
    qualityScore: pick(j, 'quality.score'),
    qualityBlocking: pick(j, 'quality.blocking'),
    qualityWarnings: pick(j, 'quality.warnings'),
    origin: j.origin,
    submittedBy: j.submittedBy,
    submittedAt: j.submittedAt,
    approvedBy: j.approvedBy,
    approvedAt: j.approvedAt,
    rejectionReason: j.rejectionReason,
    lastUpdated: j.lastUpdated,
    views: j.viewsCount
  }));
  const updates: Row[] = [];
  for (const j of jobs) {
    const u = (j.updates ?? {}) as Row;
    for (const k of UPDATE_KEYS) {
      const x = u[k] as Row | undefined;
      updates.push({ jobId: j.id, jobTitle: j.title, update: label(k), status: x?.status ?? 'not set', url: x?.url, date: x?.date, note: x?.note });
    }
  }
  const seo = jobs.map((j) => ({ jobId: j.id, jobTitle: j.title, slug: j.slug, ...((j.seo as Row) ?? {}) }));
  const duplicates = childRows(jobs, 'possibleDuplicates');
  return [
    howToUpdateSheet,
    { name: 'Summary', rows: summary },
    { name: 'Vacancies', rows: childRows(jobs, 'vacancyDetails') },
    { name: 'Important dates', rows: childRows(jobs, 'importantDates') },
    { name: 'Fees', rows: childRows(jobs, 'feeDetails') },
    { name: 'Age relaxation', rows: childRows(jobs, 'ageRelaxation') },
    { name: 'Selection process', rows: childRows(jobs, 'selectionProcess') },
    { name: 'How to apply', rows: childRows(jobs, 'howToApply') },
    { name: 'FAQs', rows: childRows(jobs, 'faqs') },
    { name: 'Exam updates', rows: updates },
    { name: 'SEO', rows: seo },
    { name: 'Possible duplicates', rows: duplicates },
    allColumnsSheet(jobs),
    keyValueSheet(jobs, 'id', 'title')
  ];
}
