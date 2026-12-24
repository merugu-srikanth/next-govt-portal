import React, { useMemo, useState } from 'react';
import { CheckCircle, MessageSquareText, RefreshCw, Star, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { feedbackService, PageFeedback } from '../services/feedback.service';
import { confirmDialog, notify } from '../components/Dialogs';
import { useLive } from '../lib/use-live';
import { CardListSkeleton } from '../components/skeletons';

const SITE = 'https://govtcareeralerts.com';

/** Visitor feedback and reviews sent from the "Was this page helpful?" box on every public page. */
export const FeedbackPage: React.FC = () => {
  const { data, loading, reload: load, change } = useLive(() => feedbackService.list());
  const items = useMemo(() => data || [], [data]);
  const [filter, setFilter] = useState<'all' | 'new' | 'negative'>('all');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((f) => {
      if (filter === 'new' && f.status !== 'new') return false;
      if (filter === 'negative' && !(f.helpful === 'no' || (f.rating && f.rating <= 2))) return false;
      if (q && !`${f.pagePath} ${f.pageTitle} ${f.message} ${f.name || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, filter, query]);

  const rated = items.filter((f) => f.rating);
  const avg = rated.length ? (rated.reduce((s, f) => s + (f.rating || 0), 0) / rated.length).toFixed(1) : '–';
  const yes = items.filter((f) => f.helpful === 'yes').length;
  const no = items.filter((f) => f.helpful === 'no').length;

  const markRead = async (f: PageFeedback) => {
    const status = f.status === 'new' ? 'read' : 'new';
    const undo = change((all) => all.map((x) => (x.id === f.id ? { ...x, status } : x)));
    await feedbackService.setStatus(f.id, status).catch((e) => {
      undo();
      notify.error(e instanceof Error ? e.message : 'Could not save');
    });
  };
  const remove = async (f: PageFeedback) => {
    if (!(await confirmDialog({ title: 'Delete this feedback permanently?', confirmText: 'Delete', tone: 'danger' }))) return;
    const undo = change((all) => all.filter((x) => x.id !== f.id));
    await feedbackService.remove(f.id).catch((e) => {
      undo();
      notify.error(e instanceof Error ? e.message : 'Could not delete');
    });
  };

  const pill = (key: typeof filter, label: string) => (
    <button
      type="button"
      onClick={() => setFilter(key)}
      className={`px-3 py-1.5 rounded-lg font-bold transition ${filter === key ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-blue-600" /> Page Feedback &amp; Reviews
          </h2>
          <p className="text-xs text-slate-500">From the “Was this page helpful?” box at the end of every public page. Plain text only.</p>
        </div>
        <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Total', items.length],
          ['Unread', items.filter((f) => f.status === 'new').length],
          ['Average rating', avg],
          ['Helpful yes / no', `${yes} / ${no}`]
        ].map(([label, value]) => (
          <div key={String(label)} className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">{label}</p>
            <p className="text-xl font-black text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="p-1 bg-slate-200/80 rounded-xl flex items-center gap-1 text-xs w-fit">
          {pill('all', `All (${items.length})`)}
          {pill('new', 'Unread')}
          {pill('negative', 'Not helpful / low rating')}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search page, message or name…"
          className="flex-1 min-h-9 rounded-xl border border-slate-300 px-3 text-sm"
        />
      </div>

      {loading ? (
        <CardListSkeleton />
      ) : shown.length === 0 ? (
        <p className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">No feedback yet.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((f) => (
            <div key={f.id} className={`bg-white rounded-2xl border p-4 ${f.status === 'new' ? 'border-blue-300' : 'border-slate-200'}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {f.status === 'new' && <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">New</span>}
                {f.helpful === 'yes' && <span className="inline-flex items-center gap-1 text-emerald-700 font-bold"><ThumbsUp className="w-3.5 h-3.5" /> Helpful</span>}
                {f.helpful === 'no' && <span className="inline-flex items-center gap-1 text-rose-700 font-bold"><ThumbsDown className="w-3.5 h-3.5" /> Not helpful</span>}
                {f.rating ? (
                  <span className="inline-flex items-center">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-3.5 h-3.5 ${n <= (f.rating || 0) ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                    ))}
                  </span>
                ) : null}
                <span className="text-slate-500">{new Date(f.createdAt).toLocaleString('en-IN')}</span>
                {f.name && <span className="text-slate-700 font-semibold">· {f.name}</span>}
              </div>
              {/* Shown as text: React escapes it, and the API accepts plain text only. */}
              {f.message && <p className="mt-2 text-sm text-slate-800 whitespace-pre-wrap break-words">{f.message}</p>}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <a href={`${SITE}${f.pagePath}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-700 hover:underline break-all">
                  {f.pageTitle || f.pagePath}
                </a>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => markRead(f)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <CheckCircle className="w-3.5 h-3.5" /> {f.status === 'new' ? 'Mark read' : 'Mark unread'}
                  </button>
                  <button type="button" onClick={() => remove(f)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-50">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
