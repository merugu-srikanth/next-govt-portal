import { JsonStore } from '../utils/json-store';
import { todayIST } from '../utils/dates';

const FILE = 'page-views.json';
/** Daily numbers are kept this many days; the all-time total is kept forever. */
const KEEP_DAYS = 90;
const SITE_ID = '__site__';

/** One row per page (plus one "__site__" row for the whole site). */
export interface PageViewRow {
  id: string;
  path: string;
  title: string;
  /** All-time page opens */
  total: number;
  /** All-time unique visitors (first open of this page by a device) */
  uniqueTotal: number;
  /** Opens per day, YYYY-MM-DD → count (last 90 days) */
  days: Record<string, number>;
  /** Unique visitors per day */
  uniqueDays: Record<string, number>;
  firstSeen: string;
  lastSeen: string;
}

const idFor = (path: string) => `p:${path}`;

export interface JobViews {
  total: number;
  today: number;
  last7: number;
}

function trimDays(days: Record<string, number>): Record<string, number> {
  const keys = Object.keys(days).sort();
  if (keys.length <= KEEP_DAYS) return days;
  const keep = keys.slice(-KEEP_DAYS);
  return Object.fromEntries(keep.map((k) => [k, days[k]]));
}

function bump(row: PageViewRow, day: string, unique: boolean, now: string) {
  row.total += 1;
  row.days = trimDays({ ...row.days, [day]: (row.days[day] || 0) + 1 });
  if (unique) {
    row.uniqueTotal += 1;
    row.uniqueDays = trimDays({ ...row.uniqueDays, [day]: (row.uniqueDays[day] || 0) + 1 });
  }
  row.lastSeen = now;
}

const blank = (id: string, path: string, title: string, now: string): PageViewRow => ({
  id,
  path,
  title,
  total: 0,
  uniqueTotal: 0,
  days: {},
  uniqueDays: {},
  firstSeen: now,
  lastSeen: now
});

/** Counts are kept in memory and saved at most once every SAVE_EVERY_MS (one save per open was too slow). */
const SAVE_EVERY_MS = 60_000;

export class PageViewModel {
  private static rows: PageViewRow[] | null = null;
  private static saveTimer: ReturnType<typeof setTimeout> | null = null;

  private static load(): PageViewRow[] {
    if (!this.rows) this.rows = JsonStore.read<PageViewRow[]>(FILE, () => []);
    return this.rows;
  }

  private static scheduleSave(): void {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      if (this.rows) JsonStore.write(FILE, this.rows);
    }, SAVE_EVERY_MS);
  }

  /** Counts one page open. `unique` = first time this device opened this page. `newVisitor` = first page of the day. */
  public static async record(path: string, title: string, unique: boolean, newVisitor: boolean): Promise<void> {
    const rows = this.load();
    const now = new Date().toISOString();
    const day = todayIST();

    let row = rows.find((r) => r.id === idFor(path));
    if (!row) {
      row = blank(idFor(path), path, title, now);
      rows.push(row);
    }
    if (title) row.title = title;
    bump(row, day, unique, now);

    let site = rows.find((r) => r.id === SITE_ID);
    if (!site) {
      site = blank(SITE_ID, '*', 'Whole site', now);
      rows.unshift(site);
    }
    bump(site, day, newVisitor, now);

    this.scheduleSave();
  }

  /** Real visitor opens of each job page, by slug: all time, today and the last 7 days (IST). */
  public static jobViews(): Map<string, JobViews> {
    const [y, m, d] = todayIST().split('-').map(Number);
    const days = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10));
    const out = new Map<string, JobViews>();
    for (const r of this.load()) {
      if (!r.path.startsWith('/jobs/')) continue;
      out.set(r.path.slice(6), {
        total: r.total,
        today: r.days[days[0]] || 0,
        last7: days.reduce((s, k) => s + (r.days[k] || 0), 0)
      });
    }
    return out;
  }

  public static async list(): Promise<PageViewRow[]> {
    return this.load().map((r) => ({ ...r }));
  }
}
