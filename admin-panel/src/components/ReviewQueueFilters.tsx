import React from 'react';
import { X } from 'lucide-react';
import type { JobNotification } from '../types';
import { SeoFilter } from './SeoFilter';
import { ADDED_OPTIONS, filterQueue, JOB_TYPES, NO_FILTERS, postsOf, ReviewFilters } from '../lib/review-filters';

const SELECT = 'px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white max-w-full';

/** Filters of the review queue. Every number counts what that choice would show together with the other filters. */
export const ReviewQueueFilters: React.FC<{ jobs: JobNotification[]; value: ReviewFilters; onChange: (f: ReviewFilters) => void }> = ({ jobs, value, onChange }) => {
  const set = (part: Partial<ReviewFilters>) => onChange({ ...value, ...part });
  const count = (part: Partial<ReviewFilters>) => filterQueue(jobs, { ...value, ...part }).length;
  const tally = (list: string[]) => [...list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map<string, number>())];
  const states = tally(filterQueue(jobs, { ...value, state: '' }).flatMap((j) => j.state || [])).sort((a, b) => a[0].localeCompare(b[0]));
  const posts = tally(filterQueue(jobs, { ...value, posts: '' }).map((j) => String(postsOf(j)))).sort((a, b) => Number(a[0]) - Number(b[0]));
  const seo = tally(filterQueue(jobs, { ...value, seo: '' }).map((j) => String(j.seoCheck?.score ?? 0)))
    .map(([score, n]) => ({ score: Number(score), jobs: n }))
    .sort((a, b) => b.score - a.score);
  // A chosen value stays in its list when the other filters leave nothing for it
  if (value.state && !states.some(([s]) => s === value.state)) states.push([value.state, 0]);
  if (value.posts && !posts.some(([n]) => n === value.posts)) posts.push([value.posts, 0]);
  const date = /^\d{4}-/.test(value.added) ? value.added : '';

  const chip = (label: string, on: boolean, n: number, pick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={on}
      onClick={pick}
      className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${on ? 'bg-blue-600 border-blue-600 text-white' : n ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-white border-slate-200 text-slate-400'}`}
    >
      {label} ({n})
    </button>
  );

  return (
    <div className="space-y-2.5 rounded-2xl bg-slate-50 border border-slate-200 p-3">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Job type">
        <span className="w-12 text-xs font-bold text-slate-500">Type</span>
        {chip('All', !value.type, count({ type: '' }), () => set({ type: '' }))}
        {JOB_TYPES.map((t) => chip(t.label, value.type === t.value, count({ type: t.value }), () => set({ type: t.value })))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="When it was added">
        <span className="w-12 text-xs font-bold text-slate-500">Added</span>
        {chip('Any time', !value.added, count({ added: '' }), () => set({ added: '' }))}
        {ADDED_OPTIONS.map((o) => chip(o.label, value.added === o.value, count({ added: o.value }), () => set({ added: o.value })))}
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
          Date
          <input type="date" value={date} onChange={(e) => set({ added: e.target.value })} className={`${SELECT} ${date ? 'border-blue-600 text-blue-700' : ''}`} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Source" value={value.source} onChange={(e) => set({ source: e.target.value })} className={SELECT}>
          <option value="">All sources ({count({ source: '' })})</option>
          <option value="ai">AI jobs ({count({ source: 'ai' })})</option>
          <option value="manual">Manual jobs ({count({ source: 'manual' })})</option>
        </select>
        <SeoFilter counts={seo} value={value.seo} onChange={(v) => set({ seo: v })} className={SELECT} />
        <select aria-label="State" value={value.state} onChange={(e) => set({ state: e.target.value })} className={SELECT}>
          <option value="">All states</option>
          {states.map(([s, n]) => (
            <option key={s} value={s}>{s} ({n})</option>
          ))}
        </select>
        <select aria-label="Number of posts" value={value.posts} onChange={(e) => set({ posts: e.target.value })} className={SELECT}>
          <option value="">All post counts</option>
          {posts.map(([n, c]) => (
            <option key={n} value={n}>
              {n === '0' ? 'Posts not stated' : `${Number(n).toLocaleString('en-IN')} post${n === '1' ? '' : 's'}`} ({c} job{c === 1 ? '' : 's'})
            </option>
          ))}
        </select>
        {Object.values(value).some(Boolean) && (
          <button type="button" onClick={() => onChange(NO_FILTERS)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-rose-700 cursor-pointer">
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>
    </div>
  );
};
