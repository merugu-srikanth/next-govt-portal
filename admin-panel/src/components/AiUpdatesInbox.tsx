import React, { useEffect, useState } from 'react';
import { CardListSkeleton } from './skeletons';
import { useMore } from '../lib/use-more';
import { Check, ExternalLink, Loader2, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';
import { jobService } from '../services/job.service';
import { JobNotification, UpdateKind } from '../types';
import { buttonClass, inputClass } from './form';

type InboxKind = UpdateKind | 'examDate';

export interface AiUpdateSuggestion {
  id: string;
  kind: InboxKind;
  title: string;
  organization?: string;
  examName?: string;
  url: string;
  date?: string;
  note?: string;
  candidates: { id: string; title: string; score: number }[];
  jobId: string | null;
  status: 'pending' | 'approved' | 'rejected';
  receivedAt: string;
}

const KIND_LABEL: Record<InboxKind, string> = {
  admitCard: 'Admit card',
  answerKey: 'Answer key',
  result: 'Result',
  syllabus: 'Syllabus',
  interview: 'Interview / DV',
  examDate: 'Exam date'
};

/**
 * Admit cards, results, interview and exam dates the AI scraper found for jobs already on the website.
 * Nothing changes on the website until an admin approves a suggestion.
 */
export const AiUpdatesInbox: React.FC<{ jobs: JobNotification[]; canPublish: boolean; onChanged: () => void }> = ({ jobs, canPublish, onChanged }) => {
  const [items, setItems] = useState<AiUpdateSuggestion[] | null>(null);
  const [error, setError] = useState('');
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  /** A decided suggestion leaves the list at once; the fresh list follows. */
  const load = () =>
    api
      .get<AiUpdateSuggestion[]>('/admin/exam-update-inbox?status=pending')
      .then((r) => setItems(r.data))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load AI suggestions'));

  useEffect(() => {
    load();
  }, []);

  const decide = async (s: AiUpdateSuggestion, approve: boolean) => {
    const jobId = choice[s.id] ?? s.jobId ?? '';
    setBusy(s.id);
    setMessage(null);
    try {
      if (approve) {
        if (!jobId) throw new Error('Choose the job this update belongs to.');
        const job = jobs.find((j) => j.id === jobId) ?? (await jobService.getJobById(jobId)).data;
        const date = dates[s.id] ?? s.date ?? '';
        let payload: Partial<JobNotification> & { publishNow?: boolean };
        if (s.kind === 'examDate') {
          if (!date) throw new Error('Enter the exam date first.');
          payload = { examDate: date, publishNow: canPublish };
        } else {
          payload = {
            updates: { ...(job.updates || {}), [s.kind]: { status: 'released', url: s.url, ...(date ? { date } : {}), ...(s.note ? { note: s.note } : {}) } },
            publishNow: canPublish
          };
        }
        const res = await jobService.updateJob(job.id, payload as Partial<JobNotification>);
        await api.patch(`/admin/exam-update-inbox/${s.id}`, { status: 'approved', jobId: job.id });
        setMessage({ ok: !res.message?.includes('not published'), text: `${KIND_LABEL[s.kind]} added to "${job.title}". ${res.message || ''}` });
        onChanged();
      } else {
        await api.patch(`/admin/exam-update-inbox/${s.id}`, { status: 'rejected' });
        setMessage({ ok: true, text: 'Rejected. Nothing changed on the website.' });
      }
      setItems((list) => list?.filter((x) => x.id !== s.id) || null);
      void load();
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Could not save' });
    } finally {
      setBusy(null);
    }
  };

  const { visible, more } = useMore(items || [], '', 10);

  if (error) return <p className="text-xs text-rose-700">{error}</p>;
  if (!items) return <CardListSkeleton rows={2} />;

  return (
    <div className="bg-white rounded-2xl border border-violet-200 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-violet-600" />
        <h2 className="text-sm font-black text-slate-900">AI suggestions ({items.length})</h2>
      </div>
      <p className="text-[11px] text-slate-500">
        Found by the AI scraper from official notices. Check the link and the job, then approve: it is added to that job&apos;s page. Reject leaves the website unchanged.
      </p>
      {message && <div role="status" className={`p-2 rounded-xl text-xs font-semibold border ${message.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>{message.text}</div>}
      {items.length === 0 && <p className="text-xs text-slate-400">Nothing waiting. In the scraper, select admit card / result notices and click "Scrape with AI".</p>}
      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-[11px] text-slate-500">
              <tr>
                <th className="p-2">Update</th>
                <th className="p-2">Official link</th>
                <th className="p-2">Date</th>
                <th className="p-2">Add to job</th>
                <th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => {
                const selected = choice[s.id] ?? s.jobId ?? '';
                const others = jobs.filter((j) => !s.candidates.some((c) => c.id === j.id));
                return (
                  <tr key={s.id} className="border-t border-slate-100 align-top">
                    <td className="p-2 max-w-[280px]">
                      <span className="inline-block rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">{KIND_LABEL[s.kind]}</span>
                      <p className="mt-1 font-bold text-slate-900">{s.examName || s.title}</p>
                      {s.organization && <p className="text-[11px] text-slate-500">{s.organization}</p>}
                      {s.note && <p className="text-[11px] text-slate-500">{s.note}</p>}
                    </td>
                    <td className="p-2 max-w-[200px]">
                      <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-700 hover:underline break-all">
                        {(() => { try { return new URL(s.url).hostname.replace(/^www\./, ''); } catch { return s.url; } })()} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="p-2">
                      <input type="date" aria-label="Date" className={`${inputClass} w-36`} value={dates[s.id] ?? s.date ?? ''} onChange={(e) => setDates({ ...dates, [s.id]: e.target.value })} />
                    </td>
                    <td className="p-2 min-w-[240px]">
                      <select aria-label="Job" className={inputClass} value={selected} onChange={(e) => setChoice({ ...choice, [s.id]: e.target.value })}>
                        <option value="">Choose the job…</option>
                        {s.candidates.length > 0 && (
                          <optgroup label="Best matches">
                            {s.candidates.map((c) => <option key={c.id} value={c.id}>{c.title} ({Math.round(Math.min(1, c.score) * 100)}%)</option>)}
                          </optgroup>
                        )}
                        <optgroup label="All published jobs">
                          {others.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                        </optgroup>
                      </select>
                      {s.candidates.length === 0 && <p className="mt-1 text-[11px] text-amber-700">No matching job found. Choose one, or reject if the job is not on the website.</p>}
                    </td>
                    <td className="p-2 whitespace-nowrap text-right space-x-1">
                      <button type="button" disabled={busy === s.id} className={`${buttonClass.success} inline-flex items-center gap-1`} onClick={() => decide(s, true)}>
                        {busy === s.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Approve
                      </button>
                      <button type="button" disabled={busy === s.id} className={`${buttonClass.plain} inline-flex items-center gap-1`} onClick={() => decide(s, false)}>
                        <X className="w-3 h-3" /> Reject
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {more}
        </div>
      )}
    </div>
  );
};
