import { Request, Response, NextFunction } from 'express';
import { JobModel } from '../models/job.model';
import { PageViewModel } from '../models/page-view.model';
import { JobNotification } from '../types/job.types';
import { ApiResponseView } from '../views/api-response.view';
import { stateKey } from '../utils/states';
import { addedAt, istDay, istDaysAgo } from '../utils/job-dates';

type Count = { name: string; jobs: number; vacancies: number };

const approval = (j: JobNotification) => j.approvalStatus || 'approved';
const posts = (j: JobNotification) => Number(j.totalVacancies) || 0;

function tally(jobs: JobNotification[], keysOf: (j: JobNotification) => string[], top = 0): Count[] {
  const map = new Map<string, Count>();
  for (const j of jobs) {
    for (const raw of new Set(keysOf(j))) {
      const name = (raw || '').trim() || 'Not set';
      const row = map.get(name) || { name, jobs: 0, vacancies: 0 };
      row.jobs += 1;
      row.vacancies += posts(j);
      map.set(name, row);
    }
  }
  const rows = [...map.values()].sort((a, b) => b.jobs - a.jobs || b.vacancies - a.vacancies);
  return top ? rows.slice(0, top) : rows;
}

/** Days between today (IST) and an ISO date; negative = in the past. NaN if no date. */
function daysUntil(isoDate: string | undefined, today: string): number {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return NaN;
  return Math.round((Date.parse(isoDate.slice(0, 10)) - Date.parse(today)) / 86_400_000);
}

/**
 * GET /admin/jobs/report — real numbers for the Jobs page and the Reports page.
 * Query: days (7 | 30 | 90, default 30), department, state, origin (manual | bulk | ai-scraper).
 */
export class JobReportController {
  public static async getReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const days = [7, 14, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
      const department = String(req.query.department || '').trim();
      const state = String(req.query.state || '').trim();
      const origin = String(req.query.origin || '').trim();

      let jobs = JobModel.allWithStatus();
      if (department) {
        const d = department.toLowerCase().replace(/[^a-z0-9]/g, '');
        jobs = jobs.filter((j) => (j.department || '').toLowerCase().replace(/[^a-z0-9]/g, '') === d);
      }
      if (state) {
        const k = stateKey(state);
        jobs = jobs.filter((j) => (j.state || []).some((s) => stateKey(s) === k));
      }
      if (origin) jobs = jobs.filter((j) => (j.origin || 'manual') === origin);

      const today = istDaysAgo(0);
      const yesterday = istDaysAgo(1);
      const weekStart = istDaysAgo(6);
      const added = (j: JobNotification) => istDay(addedAt(j));
      const published = (j: JobNotification) => (approval(j) === 'approved' ? istDay(j.approvedAt) : '');

      const live = jobs.filter((j) => approval(j) === 'approved');
      const openLive = live.filter((j) => j.status === 'Open');

      // Daily series, oldest first
      const series = Array.from({ length: days }, (_, i) => istDaysAgo(days - 1 - i));
      const addedByDay = new Map<string, number>();
      const publishedByDay = new Map<string, number>();
      const vacanciesByDay = new Map<string, number>();
      for (const j of jobs) {
        const a = added(j);
        if (a) {
          addedByDay.set(a, (addedByDay.get(a) || 0) + 1);
          vacanciesByDay.set(a, (vacanciesByDay.get(a) || 0) + posts(j));
        }
        const p = published(j);
        if (p) publishedByDay.set(p, (publishedByDay.get(p) || 0) + 1);
      }

      // Site-wide and job-page visits per day
      const rows = await PageViewModel.list();
      const site = rows.find((r) => r.id === '__site__');
      const jobPageDays = new Map<string, number>();
      for (const r of rows) {
        if (!r.path.startsWith('/jobs/')) continue;
        for (const [d, n] of Object.entries(r.days || {})) jobPageDays.set(d, (jobPageDays.get(d) || 0) + n);
      }
      const daily = series.map((date) => ({
        date,
        added: addedByDay.get(date) || 0,
        published: publishedByDay.get(date) || 0,
        vacancies: vacanciesByDay.get(date) || 0,
        siteViews: site?.days?.[date] || 0,
        jobViews: jobPageDays.get(date) || 0
      }));

      // Last dates of open live jobs
      const deadlines = { today: 0, next3: 0, next7: 0, next30: 0, later: 0, notSet: 0, passed: 0 };
      for (const j of openLive) {
        const d = daysUntil(j.lastDateToApply, today);
        if (Number.isNaN(d)) deadlines.notSet += 1;
        else if (d < 0) deadlines.passed += 1;
        else if (d === 0) deadlines.today += 1;
        else if (d <= 3) deadlines.next3 += 1;
        else if (d <= 7) deadlines.next7 += 1;
        else if (d <= 30) deadlines.next30 += 1;
        else deadlines.later += 1;
      }

      const views = PageViewModel.jobViews();
      const topViewed = live
        .map((j) => ({ id: j.id, title: j.title, slug: j.slug, ...(views.get(j.slug) || { total: 0, today: 0, last7: 0 }) }))
        .filter((j) => j.total > 0)
        .sort((a, b) => b.last7 - a.last7 || b.total - a.total)
        .slice(0, 10);

      const closingSoon = openLive
        .map((j) => ({ id: j.id, title: j.title, slug: j.slug, lastDateToApply: j.lastDateToApply, daysLeft: daysUntil(j.lastDateToApply, today), vacancies: posts(j) }))
        .filter((j) => j.daysLeft >= 0 && j.daysLeft <= 7)
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 10);

      const recent = [...jobs]
        .sort((a, b) => addedAt(b).localeCompare(addedAt(a)))
        .slice(0, 8)
        .map((j) => ({ id: j.id, title: j.title, slug: j.slug, addedAt: addedAt(j), approvalStatus: approval(j), origin: j.origin || 'manual', vacancies: posts(j) }));

      const sum = (list: JobNotification[]) => list.reduce((s, j) => s + posts(j), 0);
      const count = (pred: (j: JobNotification) => boolean) => jobs.filter(pred).length;
      const inPeriod = (day: string) => day >= series[0];

      ApiResponseView.success(
        res,
        {
          generatedAt: new Date().toISOString(),
          today,
          days,
          filters: { department, state, origin },
          approval: {
            all: jobs.length,
            draft: count((j) => approval(j) === 'draft'),
            pending: count((j) => approval(j) === 'pending'),
            approved: live.length,
            rejected: count((j) => approval(j) === 'rejected')
          },
          live: {
            jobs: live.length,
            vacancies: sum(live),
            open: openLive.length,
            openVacancies: sum(openLive),
            upcoming: live.filter((j) => j.status === 'Upcoming').length,
            closed: live.filter((j) => j.status === 'Closed').length,
            walkIn: live.filter((j) => j.isWalkIn).length,
            closingIn7: deadlines.today + deadlines.next3 + deadlines.next7
          },
          activity: {
            addedToday: count((j) => added(j) === today),
            addedYesterday: count((j) => added(j) === yesterday),
            addedThisWeek: count((j) => added(j) >= weekStart),
            addedInPeriod: count((j) => inPeriod(added(j))),
            publishedToday: count((j) => published(j) === today),
            publishedYesterday: count((j) => published(j) === yesterday),
            publishedThisWeek: count((j) => published(j) >= weekStart),
            publishedInPeriod: count((j) => inPeriod(published(j))),
            vacanciesAddedToday: sum(jobs.filter((j) => added(j) === today)),
            aiPending: count((j) => approval(j) === 'pending' && j.origin === 'ai-scraper'),
            incomingUpdates: count((j) => Boolean(j.ingest?.incomingUpdate))
          },
          views: {
            siteToday: site?.days?.[today] || 0,
            siteTotal: site?.total || 0,
            siteInPeriod: daily.reduce((s, d) => s + d.siteViews, 0),
            jobPagesInPeriod: daily.reduce((s, d) => s + d.jobViews, 0)
          },
          daily,
          deadlines,
          byStatus: [
            { name: 'Open', jobs: openLive.length },
            { name: 'Upcoming', jobs: live.filter((j) => j.status === 'Upcoming').length },
            { name: 'Closed', jobs: live.filter((j) => j.status === 'Closed').length }
          ],
          byOrigin: tally(jobs, (j) => [j.origin || 'manual']),
          byDepartment: tally(live, (j) => [j.department]),
          byState: tally(live, (j) => j.state || [], 15),
          byQualification: tally(live, (j) => j.qualifications || [], 12),
          departments: tally(jobs, (j) => [j.department]).map((r) => r.name).sort(),
          states: tally(jobs, (j) => j.state || []).map((r) => r.name).sort(),
          topViewed,
          closingSoon,
          recent
        },
        undefined,
        'Jobs report'
      );
    } catch (error) {
      next(error);
    }
  }
}
