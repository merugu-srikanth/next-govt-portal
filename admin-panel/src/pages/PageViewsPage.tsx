import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Eye, RefreshCw, Users } from 'lucide-react';
import { pageViewService, PageViewReport, PageViewStats } from '../services/page-view.service';

const SITE = 'https://govtcareeralerts.com';
type SortKey = 'today' | 'yesterday' | 'last7' | 'last30' | 'total' | 'unique30';
type Kind = 'all' | 'jobs' | 'lists' | 'other';

const kindOf = (p: string): Kind =>
  p.startsWith('/jobs/') ? 'jobs' : /^\/(govt-jobs|jobs-by-|walk-in-jobs|admit-cards|answer-keys|results|syllabus)/.test(p) || p === '/' ? 'lists' : 'other';

const n = (v: number) => v.toLocaleString('en-IN');

/** How many people open each public page: today, yesterday, 7 days, 30 days and all time. */
export const PageViewsPage: React.FC = () => {
  const [data, setData] = useState<PageViewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [sort, setSort] = useState<SortKey>('last30');

  const load = async () => {
    setLoading(true);
    try {
      const res = await pageViewService.report();
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const pages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.pages || [])
      .filter((p) => (kind === 'all' || kindOf(p.path) === kind) && (!q || `${p.path} ${p.title}`.toLowerCase().includes(q)))
      .sort((a, b) => b[sort] - a[sort] || b.total - a.total);
  }, [data, query, kind, sort]);

  const site = data?.site;
  const daily = data?.daily || [];
  const peak = Math.max(1, ...daily.map((d) => d.views));

  const cards: Array<[string, string, string]> = [
    ['Views today', n(site?.today || 0), `${n(site?.uniqueToday || 0)} visitors`],
    ['Yesterday', n(site?.yesterday || 0), 'page views'],
    ['Last 7 days', n(site?.last7 || 0), `${n(site?.unique7 || 0)} visitor-days`],
    ['Last 30 days', n(site?.last30 || 0), `${n(site?.unique30 || 0)} visitor-days`],
    ['All time', n(site?.total || 0), `${n(data?.pages.length || 0)} pages opened`]
  ];

  const th = (key: SortKey, label: string) => (
    <th className="px-3 py-2 text-right">
      <button type="button" onClick={() => setSort(key)} className={`font-bold ${sort === key ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'}`}>
        {label}{sort === key ? ' ↓' : ''}
      </button>
    </th>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" /> Page Views
          </h2>
          <p className="text-xs text-slate-500">
            How many times each page was opened by real visitors (bots and repeat refreshes in the same visit are not counted). Dates in IST.
          </p>
        </div>
        <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map(([label, value, sub]) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">{label}</p>
            <p className="text-2xl font-black text-slate-900">{value}</p>
            <p className="text-[11px] text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-slate-900">Last 30 days</p>
          <p className="text-[11px] text-slate-500 flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-600" /> Views</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Visitors</span>
          </p>
        </div>
        <div className="flex items-end gap-1 h-40">
          {daily.map((d) => (
            <div key={d.date} className="flex-1 h-full flex flex-col justify-end items-center gap-0.5 group relative" title={`${d.date}: ${d.views} views, ${d.visitors} visitors`}>
              <div className="w-full flex items-end gap-px h-full">
                <div className="flex-1 bg-blue-600 rounded-t-sm" style={{ height: `${(d.views / peak) * 100}%` }} />
                <div className="flex-1 bg-emerald-500 rounded-t-sm" style={{ height: `${(d.visitors / peak) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>{daily[0]?.date}</span>
          <span>{daily[daily.length - 1]?.date}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="p-1 bg-slate-200/80 rounded-xl flex items-center gap-1 text-xs w-fit">
          {(['all', 'jobs', 'lists', 'other'] as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize ${kind === k ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
            >
              {k === 'jobs' ? 'Job pages' : k === 'lists' ? 'Listing pages' : k}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search page or title…"
          className="flex-1 min-h-9 rounded-xl border border-slate-300 px-3 text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left font-bold text-slate-600">Page</th>
              {th('today', 'Today')}
              {th('yesterday', 'Yesterday')}
              {th('last7', '7 days')}
              {th('last30', '30 days')}
              {th('total', 'All time')}
              {th('unique30', 'Unique (30d)')}
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">Loading…</td></tr>
            ) : pages.length === 0 ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">No page views yet. Counts start from the first visit after this update.</td></tr>
            ) : (
              pages.map((p: PageViewStats) => (
                <tr key={p.path} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 max-w-[420px]">
                    <a href={`${SITE}${p.path}`} target="_blank" rel="noreferrer" className="block font-semibold text-slate-900 hover:text-blue-700 truncate">
                      {p.title || p.path}
                    </a>
                    <span className="block text-[11px] text-slate-500 truncate">{p.path}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-slate-900">{n(p.today)}</td>
                  <td className="px-3 py-2 text-right">{n(p.yesterday)}</td>
                  <td className="px-3 py-2 text-right">{n(p.last7)}</td>
                  <td className="px-3 py-2 text-right">{n(p.last30)}</td>
                  <td className="px-3 py-2 text-right">{n(p.total)}</td>
                  <td className="px-3 py-2 text-right text-emerald-700 font-semibold inline-flex items-center justify-end gap-1 w-full">
                    <Users className="w-3 h-3" /> {n(p.unique30)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-500 flex items-center gap-1">
        <Eye className="w-3.5 h-3.5" /> “Unique” = first time a device opened that page. Daily numbers are kept for 90 days; all-time totals forever.
      </p>
    </div>
  );
};
