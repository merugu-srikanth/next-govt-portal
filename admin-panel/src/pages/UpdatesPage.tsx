import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, Pencil } from 'lucide-react';
import { jobService } from '../services/job.service';
import { useAuth } from '../context/AuthContext';
import { JobNotification, JobUpdates, UPDATE_KINDS, UpdateKind } from '../types';
import { UpdatesEditor, statusChip } from '../components/UpdatesEditor';
import { AiUpdatesInbox } from '../components/AiUpdatesInbox';
import { buttonClass, inputClass } from '../components/form';
import { SITE_URL } from '../config';
import { ExcelButton } from '../components/ExcelButton';
import { ExcelImportButton } from '../components/ExcelImportButton';
import { exportExamUpdates } from '../lib/exports';

type Filter = 'all' | 'missing' | `${UpdateKind}:${'released' | 'not_released'}`;

/** One place to keep admit cards, answer keys, results and syllabus links up to date for every job. */
export const UpdatesPage: React.FC = () => {
  const { user } = useAuth();
  const canPublish = user?.role === 'superadmin' || user?.role === 'admin';
  const [jobs, setJobs] = useState<JobNotification[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<JobUpdates>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    jobService
      .getJobs({ approvalStatus: 'all', limit: 500, sortBy: 'latest' })
      // Jobs visitors can see: approved ones, and live ones with edits waiting for review
      .then((r) => setJobs(r.data.filter((j) => j.approvalStatus === 'approved' || j.hasLiveVersion)))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load jobs'));

  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (jobs || []).filter((j) => {
      if (q && !`${j.title} ${j.organization}`.toLowerCase().includes(q)) return false;
      if (filter === 'all') return true;
      if (filter === 'missing') return !j.updates || UPDATE_KINDS.every((k) => !j.updates?.[k.key]);
      const [kind, status] = filter.split(':') as [UpdateKind, string];
      return j.updates?.[kind]?.status === status;
    });
  }, [jobs, query, filter]);

  const open = (job: JobNotification) => {
    setOpenId(openId === job.id ? null : job.id);
    setDraft(job.updates || {});
    setMessage(null);
  };

  const save = async (job: JobNotification) => {
    setSaving(true);
    setMessage(null);
    try {
      // Only the updates change; an admin can publish them at once on a live job with no other pending edits
      const res = await jobService.updateJob(job.id, { updates: draft, publishNow: canPublish } as Partial<JobNotification>);
      setMessage({ ok: !res.message?.includes('not published'), text: res.message || 'Saved' });
      setOpenId(null);
      await load();
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const counts = (kind: UpdateKind, status: string) => (jobs || []).filter((j) => j.updates?.[kind]?.status === status).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-lg font-black text-slate-900">Exam updates</h1>
        <p className="text-xs text-slate-500">Admit cards, answer keys, results and syllabus links of published jobs. Released links appear on the job page and on the website&apos;s admit card, answer key, result and syllabus pages.</p>
      </div>
        <span className="flex flex-wrap items-center gap-2">
          <ExcelButton onExport={exportExamUpdates} title="Every job's exam updates and all AI suggestions, with every field" />
          <ExcelImportButton onDone={load} />
        </span>
      </div>

      {jobs && <AiUpdatesInbox jobs={jobs} canPublish={canPublish} onChanged={load} />}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {UPDATE_KINDS.map((k) => (
          <button key={k.key} type="button" onClick={() => setFilter(`${k.key}:released`)} className="text-left bg-white rounded-2xl border border-slate-200 p-3 hover:border-slate-300 cursor-pointer">
            <p className="text-[11px] font-bold text-slate-500">{k.label}</p>
            <p className="text-sm font-black text-slate-900">{counts(k.key, 'released')} released</p>
            <p className="text-[11px] text-amber-700">{counts(k.key, 'not_released')} awaited</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <input className={`${inputClass} max-w-xs`} placeholder="Search job or organisation" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filter" className={`${inputClass} max-w-xs`} value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
          <option value="all">All published jobs</option>
          <option value="missing">No updates set yet</option>
          {UPDATE_KINDS.map((k) => (
            <React.Fragment key={k.key}>
              <option value={`${k.key}:released`}>{k.label}: released</option>
              <option value={`${k.key}:not_released`}>{k.label}: not released yet</option>
            </React.Fragment>
          ))}
        </select>
      </div>

      {message && <div role="status" className={`p-3 rounded-xl text-xs font-semibold border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>{message.text}</div>}
      {error && <p className="text-xs text-rose-700">{error}</p>}
      {!jobs && !error && <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>}

      {jobs && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left text-[11px] text-slate-500">
              <tr>
                <th className="p-3">Job</th>
                <th className="p-3">Exam date</th>
                {UPDATE_KINDS.map((k) => <th key={k.key} className="p-3">{k.label.split(' /')[0]}</th>)}
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={UPDATE_KINDS.length + 3} className="p-6 text-center text-slate-400">No jobs match.</td></tr>}
              {shown.map((j) => (
                <React.Fragment key={j.id}>
                  <tr className="border-t border-slate-100 align-top">
                    <td className="p-3 max-w-[340px]">
                      <p className="font-bold text-slate-900">{j.title}</p>
                      <p className="text-[11px] text-slate-500">{j.organization} • {j.status}</p>
                    </td>
                    <td className="p-3 whitespace-nowrap">{j.examDate || <span className="text-slate-400">To be announced</span>}</td>
                    {UPDATE_KINDS.map((k) => <td key={k.key} className="p-3">{statusChip(j.updates?.[k.key])}</td>)}
                    <td className="p-3 whitespace-nowrap text-right space-x-1">
                      <button type="button" className={buttonClass.plain} onClick={() => open(j)}>{openId === j.id ? 'Close' : 'Edit updates'}</button>
                      <Link to={`/jobs/${j.id}/edit?tab=Updates`} title="Open in job editor" className="inline-flex p-2 text-slate-400 hover:text-blue-700"><Pencil className="w-3.5 h-3.5" /></Link>
                      <a href={`${SITE_URL}/jobs/${j.slug}`} target="_blank" rel="noreferrer" title="View on website" className="inline-flex p-2 text-slate-400 hover:text-blue-700"><ExternalLink className="w-3.5 h-3.5" /></a>
                    </td>
                  </tr>
                  {openId === j.id && (
                    <tr className="bg-slate-50/60">
                      <td colSpan={UPDATE_KINDS.length + 3} className="p-3 space-y-3">
                        <UpdatesEditor value={draft} onChange={setDraft} />
                        <div className="flex gap-2 justify-end">
                          <button type="button" className={buttonClass.plain} onClick={() => setOpenId(null)}>Cancel</button>
                          <button type="button" disabled={saving} className={buttonClass.success} onClick={() => save(j)}>
                            {saving ? 'Saving…' : canPublish ? 'Save and publish' : 'Submit for approval'}
                          </button>
                        </div>
                        {j.approvalStatus !== 'approved' && <p className="text-[11px] text-amber-700">This job also has other edits waiting for review; publishing here publishes them too.</p>}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
