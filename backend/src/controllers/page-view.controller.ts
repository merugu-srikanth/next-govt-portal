import { Request, Response, NextFunction } from 'express';
import { PageViewModel, PageViewRow } from '../models/page-view.model';
import { ApiResponseView } from '../views/api-response.view';
import { todayIST } from '../utils/dates';

/** Crawlers, previews and test tools are not visitors. */
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|lighthouse|headless|pagespeed|uptime|curl|wget|python|axios|node-fetch|go-http/i;

function dayKey(offset: number): string {
  const [y, m, d] = todayIST().split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - offset));
  return t.toISOString().slice(0, 10);
}

function sumLast(days: Record<string, number>, n: number): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += days[dayKey(i)] || 0;
  return s;
}

export class PageViewController {
  /** POST /public/pageview  { path, title, unique, newVisitor } — sent once per page per visit by the website. */
  public static async record(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ua = String(req.headers['user-agent'] || '');
      const body = (req.body || {}) as Record<string, unknown>;
      const path = typeof body.path === 'string' ? body.path.trim().toLowerCase().replace(/\/+$/, '') || '/' : '';
      // Only real site paths; nothing else is stored.
      if (!ua || BOT.test(ua) || !/^\/[a-z0-9\-_/]{0,200}$/.test(path) || path.startsWith('/__')) {
        res.status(204).end();
        return;
      }
      const title = typeof body.title === 'string' ? body.title.replace(/[<>{}`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) : '';
      await PageViewModel.record(path, title, body.unique === true, body.newVisitor === true);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }

  /** GET /admin/page-views — per-page numbers for today, yesterday, 7 days, 30 days and all time, plus a 30-day site chart. */
  public static async report(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rows = await PageViewModel.list();
      const shape = (r: PageViewRow) => ({
        path: r.path,
        title: r.title,
        today: r.days[dayKey(0)] || 0,
        yesterday: r.days[dayKey(1)] || 0,
        last7: sumLast(r.days, 7),
        last30: sumLast(r.days, 30),
        total: r.total,
        uniqueToday: r.uniqueDays[dayKey(0)] || 0,
        unique7: sumLast(r.uniqueDays, 7),
        unique30: sumLast(r.uniqueDays, 30),
        uniqueTotal: r.uniqueTotal,
        firstSeen: r.firstSeen,
        lastSeen: r.lastSeen
      });
      const site = rows.find((r) => r.id === '__site__');
      const daily = Array.from({ length: 30 }, (_, i) => {
        const d = dayKey(29 - i);
        return { date: d, views: site?.days[d] || 0, visitors: site?.uniqueDays[d] || 0 };
      });
      const pages = rows.filter((r) => r.id !== '__site__' && !r.path.startsWith('/__')).map(shape).sort((a, b) => b.last30 - a.last30 || b.total - a.total);
      ApiResponseView.success(res, { site: site ? shape(site) : null, daily, pages }, undefined, `Page views for ${pages.length} pages`);
    } catch (error) {
      next(error);
    }
  }
}
