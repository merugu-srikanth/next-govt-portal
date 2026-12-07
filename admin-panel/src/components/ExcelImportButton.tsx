import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Loader2, Upload, X, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { jobService } from '../services/job.service';
import { useAuth } from '../context/AuthContext';
import { fetchAllJobs } from '../lib/exports';
import { ImportPlan, JobPlan, planImport, preview, SheetIn } from '../lib/excel-import';
import { JobNotification } from '../types';

type Result = { ok: boolean; text: string };

const label = (key: string) => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

/**
 * "Update from Excel": upload a workbook from "Download Excel" after editing it, see exactly which
 * jobs and fields change, then save the ticked jobs. Edits go to the review queue unless an admin
 * chooses to publish them straight away.
 */
export const ExcelImportButton: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const { user } = useAuth();
  const canPublish = user?.role === 'superadmin' || user?.role === 'admin';
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [publish, setPublish] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [filter, setFilter] = useState('');

  const read = async (file: File) => {
    setReading(true);
    setError('');
    setResults({});
    try {
      const [{ default: readXlsxFile }, jobs] = await Promise.all([
        import('read-excel-file/browser'),
        fetchAllJobs({ approvalStatus: 'all' })
      ]);
      const sheets = (await readXlsxFile(file)) as unknown as SheetIn[];
      const p = planImport(sheets, jobs);
      if (!p.tabsUsed.length) throw new Error('This file has none of the tabs from "Download Excel" (Summary, All columns, Vacancies…).');
      setFileName(file.name);
      setPlan(p);
      setPicked(new Set(p.jobs.filter((j) => j.selected).map((j) => j.id)));
      setOpen(new Set());
      setPublish(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the file');
    } finally {
      setReading(false);
      if (input.current) input.current.value = '';
    }
  };

  const apply = async () => {
    if (!plan) return;
    const list = plan.jobs.filter((j) => picked.has(j.id));
    setSaving(true);
    setDone(0);
    const out: Record<string, Result> = {};
    for (const job of list) {
      try {
        await jobService.updateJob(job.id, { ...job.patch, saveAsDraft: job.approvalStatus === 'draft' } as Partial<JobNotification>);
        out[job.id] = { ok: true, text: job.approvalStatus === 'draft' ? 'Saved as draft' : 'Saved: waiting for review' };
        if (publish && canPublish && job.approvalStatus !== 'draft') {
          try {
            await api.patch(`/admin/jobs/${job.id}/approval`, { approvalStatus: 'approved', confirmDuplicate: false });
            out[job.id] = { ok: true, text: 'Saved and published' };
          } catch (e) {
            out[job.id] = { ok: true, text: `Saved for review, not published: ${e instanceof Error ? e.message : 'publish failed'}` };
          }
        }
      } catch (e) {
        out[job.id] = { ok: false, text: e instanceof Error ? e.message : 'Save failed' };
      }
      setResults({ ...out });
      setDone((n) => n + 1);
    }
    setSaving(false);
    onDone?.();
  };

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return (plan?.jobs ?? []).filter((j) => !q || `${j.title} ${j.id} ${j.logStatus ?? ''}`.toLowerCase().includes(q));
  }, [plan, filter]);

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const finished = Object.keys(results).length > 0 && !saving;
  const failed = Object.values(results).filter((r) => !r.ok).length;

  return (
    <span className="inline-flex items-center gap-2">
      <input ref={input} type="file" accept=".xlsx" className="hidden" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
      <button
        type="button"
        title="Upload an edited file from Download Excel: you see every change before anything is saved"
        disabled={reading}
        onClick={() => input.current?.click()}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 disabled:opacity-60 cursor-pointer"
      >
        {reading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
        {reading ? 'Reading file…' : 'Update from Excel'}
      </button>
      {error && <span className="text-[11px] text-rose-700">{error}</span>}

      {plan && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-slate-900/60 overflow-y-auto">
          <div className="w-full max-w-5xl my-6 rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-black text-slate-900">Update from Excel</h3>
                <p className="text-xs text-slate-500">
                  {fileName}: <b>{plan.jobs.length}</b> jobs with changes, {plan.unchanged} unchanged
                  {plan.unknownIds.length ? `, ${plan.unknownIds.length} rows with an Id not found here (ignored)` : ''}. Tabs read: {plan.tabsUsed.join(', ')}.
                </p>
              </div>
              <button type="button" disabled={saving} onClick={() => setPlan(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 space-y-1">
                <p>Nothing is saved until you click <b>Save</b>. Only the fields listed under each job change; everything else stays as it is.</p>
                <p>Saved edits go to the <b>Review Queue</b>. A live job stays online in its approved form until the edit is approved.</p>
                <p>Rows the file&apos;s Fill Log marks as flagged, duplicate or skipped are not ticked. Tick them yourself if you still want them.</p>
              </div>
              {plan.problems.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                  {plan.problems.slice(0, 10).map((p) => <p key={p}>{p}</p>)}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search jobs…" className="px-3 py-1.5 rounded-lg border border-slate-300 w-56" />
                <button type="button" className="px-3 py-1.5 rounded-lg border border-slate-300 cursor-pointer" onClick={() => setPicked(new Set(plan.jobs.map((j) => j.id)))}>Tick all</button>
                <button type="button" className="px-3 py-1.5 rounded-lg border border-slate-300 cursor-pointer" onClick={() => setPicked(new Set())}>Untick all</button>
                <button type="button" className="px-3 py-1.5 rounded-lg border border-slate-300 cursor-pointer" onClick={() => setOpen(open.size ? new Set() : new Set(shown.map((j) => j.id)))}>{open.size ? 'Hide changes' : 'Show all changes'}</button>
                <span className="ml-auto font-bold text-slate-700">{picked.size} of {plan.jobs.length} ticked</span>
              </div>

              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 max-h-[55vh] overflow-y-auto">
                {shown.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    checked={picked.has(job.id)}
                    expanded={open.has(job.id)}
                    result={results[job.id]}
                    onCheck={() => setPicked(toggle(picked, job.id))}
                    onExpand={() => setOpen(toggle(open, job.id))}
                  />
                ))}
                {!shown.length && <li className="p-4 text-xs text-slate-500">{plan.jobs.length ? 'No job matches the search.' : 'The file has no changes compared with the jobs as they are now.'}</li>}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-t border-slate-200">
              {canPublish ? (
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={publish} disabled={saving} onChange={(e) => setPublish(e.target.checked)} />
                  Publish straight away (skips the review queue; jobs that fail the quality check or look like duplicates stay in review)
                </label>
              ) : (
                <span className="text-xs text-slate-500">Your edits go to an admin for approval.</span>
              )}
              <div className="flex items-center gap-2">
                {(saving || finished) && (
                  <span className="text-xs font-bold text-slate-700">
                    {saving ? `Saving ${done} / ${picked.size}…` : `Done: ${done - failed} saved${failed ? `, ${failed} failed` : ''}`}
                  </span>
                )}
                <button type="button" disabled={saving} onClick={() => setPlan(null)} className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 cursor-pointer">
                  {finished ? 'Close' : 'Cancel'}
                </button>
                {!finished && (
                  <button
                    type="button"
                    disabled={saving || !picked.size}
                    onClick={apply}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save {picked.size} job{picked.size === 1 ? '' : 's'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </span>
  );
};

const JobRow: React.FC<{ job: JobPlan; checked: boolean; expanded: boolean; result?: Result; onCheck: () => void; onExpand: () => void }> = ({
  job,
  checked,
  expanded,
  result,
  onCheck,
  onExpand
}) => {
  const warn = /flagged|do not publish|duplicate|skipped|unverified/i.test(job.logStatus ?? '');
  return (
    <li className="p-3">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1" checked={checked} onChange={onCheck} aria-label={`Include ${job.title}`} />
        <button type="button" onClick={onExpand} className="mt-0.5 text-slate-500 cursor-pointer" aria-label="Show changes">
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{job.title}</p>
          <p className="text-[11px] text-slate-500">
            {job.id} • now {job.approvalStatus || 'unknown'} • {job.changes.length} field{job.changes.length === 1 ? '' : 's'}: {job.changes.map((c) => label(c.field)).join(', ')}
          </p>
          {job.logStatus && (
            <p className={`mt-1 text-[11px] font-semibold ${warn ? 'text-rose-700' : 'text-emerald-700'}`}>
              Fill Log: {job.logStatus}
              {job.logNote ? <span className="font-normal text-slate-600"> – {job.logNote}</span> : null}
            </p>
          )}
          {result && (
            <p className={`mt-1 inline-flex items-center gap-1 text-[11px] font-semibold ${result.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
              {result.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />} {result.text}
            </p>
          )}
          {expanded && (
            <table className="mt-2 w-full text-[11px] border border-slate-200">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-1.5 text-left w-40">Field</th>
                  <th className="p-1.5 text-left">Now</th>
                  <th className="p-1.5 text-left">From the file</th>
                </tr>
              </thead>
              <tbody>
                {job.changes.map((c) => (
                  <tr key={c.field} className="border-t border-slate-200 align-top">
                    <td className="p-1.5 font-semibold text-slate-700">{label(c.field)}</td>
                    <td className="p-1.5 text-slate-500 break-words">{preview(c.before, 300)}</td>
                    <td className="p-1.5 text-slate-900 bg-amber-50 break-words">{preview(c.after, 300)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </li>
  );
};
