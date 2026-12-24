import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ExternalLink, RefreshCw } from 'lucide-react';
import { jobService } from '../services/job.service';
import { DuplicateWarning } from '../components/DuplicateWarning';
import { useAuth } from '../context/AuthContext';
import { ApprovalStatus, JobNotification } from '../types';
import { buttonClass, inputClass } from '../components/form';
import { ExcelButton } from '../components/ExcelButton';
import { ExcelImportButton } from '../components/ExcelImportButton';
import { exportJobs } from '../lib/exports';
import { useLive } from '../lib/use-live';
import { useMore } from '../lib/use-more';
import { CardListSkeleton } from '../components/skeletons';
import { confirmDialog } from '../components/Dialogs';

type View = 'pending' | 'duplicates' | 'updates' | 'draft' | 'approved' | 'rejected';
const VIEWS: Array<[View, string]> = [
  ['pending', 'Pending'], ['duplicates', 'Possible duplicates'], ['updates', 'New updates'], ['draft', 'Drafts'], ['approved', 'Published'], ['rejected', 'Rejected']
];

const inView = (j: JobNotification, v: View) => {
  if (v === 'updates') return Boolean(j.ingest?.incomingUpdate);
  if (v === 'duplicates') return j.approvalStatus === 'pending' && Boolean(j.possibleDuplicates?.length);
  return j.approvalStatus === v;
};

export const AiInboxPage: React.FC = () => {
  const { user } = useAuth();
  const canPublish = user?.role === 'superadmin' || user?.role === 'admin';
  const { data, loading, error, reload, change } = useLive(() => jobService.getAllJobs({ origin: 'ai-scraper', approvalStatus: 'all' }));
  const jobs = data || [];
  const [view, setView] = useState<View>('pending');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const load = () => {
    setSelected([]);
    return reload();
  };

  /** Moves the jobs to their new tab at once, while the server saves. */
  const act = async (work: () => Promise<{ message?: string }>, ids: string[], next: ApprovalStatus) => {
    const undo = change((list) => list.map((j) => (ids.includes(j.id) ? { ...j, approvalStatus: next } : j)));
    try {
      const res = await work();
      setMessage(res.message || 'Done');
    } catch (e) {
      undo();
      setMessage(e instanceof Error ? e.message : 'Failed');
    }
    await load();
  };

  const bulk = async (status: ApprovalStatus) => {
    const approve = status === 'approved';
    if (!(await confirmDialog({ title: `${approve ? 'Approve and publish' : 'Reject'} ${selected.length} job(s)?`, confirmText: approve ? 'Approve & publish' : 'Reject', tone: approve ? 'success' : 'danger' }))) return;
    act(() => jobService.bulkUpdateApproval(selected, status), selected, status);
  };

  const q = search.toLowerCase();
  const shown = jobs.filter((j) => inView(j, view) && (!q || `${j.title} ${j.organization}`.toLowerCase().includes(q)));
  const { visible, more } = useMore(shown, `${view}|${q}`);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2"><Bot className="w-5 h-5 text-blue-600" /> AI Inbox</h2>
          <p className="text-xs text-slate-500">
            Jobs received from the AI scraping tool. Nothing here is public until an admin approves it.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ExcelButton onExport={() => exportJobs({ origin: 'ai-scraper', approvalStatus: 'all' }, 'ai-inbox')} title="Every job received from the AI scraper, with every field" />
          <ExcelImportButton onDone={load} />
          <button type="button" className={`${buttonClass.plain} inline-flex items-center gap-1`} onClick={load}><RefreshCw className="w-3.5 h-3.5" /> Refresh</button>
        </div>
      </div>

      {message && <div role="status" className="p-3 rounded-xl text-xs font-semibold border bg-blue-50 border-blue-200 text-blue-900">{message}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex flex-wrap p-1 bg-white rounded-2xl border border-slate-200 text-xs font-bold">
          {VIEWS.map(([key, label]) => (
            <button key={key} type="button" onClick={() => { setView(key); setSelected([]); }} className={`px-3.5 py-1.5 rounded-xl cursor-pointer ${view === key ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
              {label} ({jobs.filter((j) => inView(j, key)).length})
            </button>
          ))}
        </div>
        <input aria-label="Search" className={`${inputClass} max-w-xs`} placeholder="Search title or organization" value={search} onChange={(e) => setSearch(e.target.value)} />
        {canPublish && selected.length > 0 && (
          <div className="flex gap-2">
            <button type="button" className={buttonClass.success} onClick={() => bulk('approved')}>Approve {selected.length}</button>
            <button type="button" className={buttonClass.danger} onClick={() => bulk('rejected')}>Reject {selected.length}</button>
          </div>
        )}
      </div>

      {canPublish && shown.length > 0 && (
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <input type="checkbox" checked={selected.length === shown.length} onChange={(e) => setSelected(e.target.checked ? shown.map((j) => j.id) : [])} /> Select all shown
        </label>
      )}

      {loading ? (
        <CardListSkeleton rows={6} />
      ) : shown.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center text-xs text-slate-500">
          {error || 'Nothing here.'} In the AI scraping tool, open Jobs and choose “Send to Govt Portal”.
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map((j) => (
            <article key={j.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-start gap-3">
              {canPublish && (
                <input type="checkbox" aria-label={`Select ${j.title}`} className="mt-1" checked={selected.includes(j.id)} onChange={() => setSelected((s) => (s.includes(j.id) ? s.filter((x) => x !== j.id) : [...s, j.id]))} />
              )}
              <div className="flex-1 min-w-[220px] space-y-1">
                <p className="text-sm font-bold text-slate-900">{j.title}</p>
                <p className="text-[11px] text-slate-500">
                  {j.organization} • {j.department} • {j.totalVacancies || '?'} posts • Last date {j.lastDateToApply || 'unknown'}
                  {j.status === 'Closed' && <span className="text-rose-600 font-bold"> (expired)</span>}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {j.quality?.blocking.map((i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">{i}</span>)}
                  {j.quality?.warnings.slice(0, 3).map((i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">{i}</span>)}
                  {Boolean(j.ingest?.issues.length) && <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">{j.ingest?.issues.length} scraper note(s)</span>}
                  {j.ingest?.incomingUpdate && <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">Changed: {j.ingest.incomingUpdate.changes.join(', ')}</span>}
                </div>
                <DuplicateWarning items={j.possibleDuplicates} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-700" title="Quality score">{j.quality?.score ?? '-'}%</span>
                {j.ingest?.sourceUrl && (
                  <a href={j.ingest.sourceUrl} target="_blank" rel="noreferrer" title="Open source notice" className="p-2 rounded-lg border border-slate-200"><ExternalLink className="w-3.5 h-3.5" /></a>
                )}
                <Link className={buttonClass.plain} to={`/jobs/${j.id}/edit`}>Review</Link>
                {j.approvalStatus === 'draft' && !canPublish && (
                  <button type="button" className={buttonClass.primary} onClick={() => act(() => jobService.submit(j.id), [j.id], 'pending')}>Submit</button>
                )}
                {canPublish && j.approvalStatus !== 'approved' && (
                  <button type="button" disabled={Boolean(j.quality?.blocking.length)} className={buttonClass.success} onClick={() => act(() => jobService.updateApproval(j.id, 'approved'), [j.id], 'approved')}>Approve</button>
                )}
                {canPublish && (j.approvalStatus === 'pending' || j.approvalStatus === 'draft') && (
                  <button type="button" className={buttonClass.danger} onClick={() => act(() => jobService.updateApproval(j.id, 'rejected', 'Rejected by admin'), [j.id], 'rejected')}>Reject</button>
                )}
                {canPublish && j.approvalStatus === 'approved' && (
                  <button type="button" className={buttonClass.danger} onClick={() => act(() => jobService.updateApproval(j.id, 'draft'), [j.id], 'draft')}>Unpublish</button>
                )}
              </div>
            </article>
          ))}
          {more}
        </div>
      )}
    </div>
  );
};
