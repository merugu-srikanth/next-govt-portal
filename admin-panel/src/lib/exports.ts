/** What each admin page downloads. Every export reads ALL records (all pages), not only those on screen. */
import { api } from '../services/api';
import { jobService, JobFilterParams } from '../services/job.service';
import { stateService } from '../services/state.service';
import { subscriptionService } from '../services/subscription.service';
import { contactService } from '../services/contact.service';
import { allColumnsSheet, downloadWorkbook, jobSheets, keyValueSheet, SheetSpec } from './excel';

type Row = Record<string, unknown>;

/** Every job matching the filters, with all fields (the API returns at most 500 per page). */
export async function fetchAllJobs(params: JobFilterParams = {}): Promise<Row[]> {
  const out: Row[] = [];
  for (let page = 1; page <= 50; page++) {
    const res = await jobService.getJobs({ ...params, page, limit: 500, full: true });
    out.push(...(res.data as unknown as Row[]));
    if (!res.meta || page >= res.meta.totalPages) break;
  }
  return out;
}

const filtersSheet = (filters: Row): SheetSpec => ({
  name: 'Filters used',
  rows: [
    { item: 'Downloaded at', value: new Date().toLocaleString('en-IN') },
    ...Object.entries(filters)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([item, value]) => ({ item, value }))
  ]
});

/** Jobs page: the jobs matching the current filters. */
export async function exportJobs(params: JobFilterParams, fileName = 'jobs'): Promise<void> {
  const jobs = await fetchAllJobs(params);
  await downloadWorkbook(fileName, [...jobSheets(jobs), filtersSheet({ ...params, records: jobs.length })]);
}

/** Review queue: pending and rejected jobs in full, plus states, pages and settings waiting for review. */
export async function exportReviewQueue(): Promise<void> {
  const [pending, rejected, queue] = await Promise.all([
    fetchAllJobs({ approvalStatus: 'pending' }),
    fetchAllJobs({ approvalStatus: 'rejected' }),
    api.get<Row>('/admin/approvals')
  ]);
  const q = (queue.data ?? {}) as { pending?: Row; rejected?: Row; counts?: Row };
  const list = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : []);
  const pendingStates = list(q.pending?.states);
  const pendingPages = list(q.pending?.pages);
  const rejectedStates = list(q.rejected?.states);
  const rejectedPages = list(q.rejected?.pages);
  const settings = q.pending?.settings ? [q.pending.settings as Row] : [];
  const jobs = [...pending, ...rejected];
  await downloadWorkbook('review-queue', [
    {
      name: 'Counts',
      rows: [
        { item: 'Pending jobs', count: pending.length },
        { item: 'Rejected jobs', count: rejected.length },
        { item: 'Pending states', count: pendingStates.length },
        { item: 'Pending pages', count: pendingPages.length },
        { item: 'Pending site settings', count: settings.length },
        { item: 'Rejected states', count: rejectedStates.length },
        { item: 'Rejected pages', count: rejectedPages.length }
      ]
    },
    ...jobSheets(jobs),
    { name: 'Pending states', rows: pendingStates },
    { name: 'Pending pages', rows: pendingPages.map((p) => ({ ...p })) },
    { name: 'Rejected states', rows: rejectedStates },
    { name: 'Rejected pages', rows: rejectedPages },
    keyValueSheet(settings.map((s) => ({ id: 'site-settings', title: 'Site settings', ...s })), 'id', 'title', 'Pending settings')
  ]);
}

/** Exam updates: every published job's updates, plus all AI suggestions (pending, approved, rejected). */
export async function exportExamUpdates(): Promise<void> {
  const [jobs, inbox] = await Promise.all([
    fetchAllJobs({ approvalStatus: 'all' }),
    api.get<Row[]>('/admin/exam-update-inbox')
  ]);
  const live = jobs.filter((j) => j.approvalStatus === 'approved' || j.hasLiveVersion);
  const suggestions = (inbox.data ?? []).map((s) => {
    const cands = Array.isArray(s.candidates) ? (s.candidates as Row[]) : [];
    const chosen = cands.find((c) => c.id === s.jobId);
    return { ...s, matchedJob: chosen?.title ?? '', candidates: cands.map((c) => `${c.title} (${Math.round(Number(c.score) * 100)}%)`).join(' | ') };
  });
  const sheets = jobSheets(live);
  await downloadWorkbook('exam-updates', [
    sheets.find((s) => s.name === 'Exam updates')!,
    { name: 'AI suggestions', rows: suggestions },
    { name: 'Exam dates', rows: live.map((j) => ({ jobId: j.id, jobTitle: j.title, examDate: j.examDate, lastDateToApply: j.lastDateToApply })) },
    ...sheets.filter((s) => s.name !== 'Exam updates')
  ]);
}

export async function exportStates(): Promise<void> {
  const res = await stateService.getStates({ approvalStatus: 'all' });
  const states = res.data as unknown as Row[];
  await downloadWorkbook('states-and-pscs', [{ name: 'States', rows: states }, keyValueSheet(states, 'slug', 'name')]);
}

export async function exportSubscribers(): Promise<void> {
  const res = await subscriptionService.getSubscribers();
  const rows = res.data as unknown as Row[];
  await downloadWorkbook('subscribers', [allColumnsSheet(rows, 'Subscribers'), keyValueSheet(rows, 'id', 'email')]);
}

export async function exportInquiries(): Promise<void> {
  const res = await contactService.getInquiries();
  const rows = res.data as unknown as Row[];
  await downloadWorkbook('inquiries', [allColumnsSheet(rows, 'Inquiries'), keyValueSheet(rows, 'id', 'subject')]);
}
