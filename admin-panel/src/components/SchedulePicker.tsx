import React, { useState } from 'react';
import { CalendarClock, X } from 'lucide-react';
import { buttonClass, inputClass } from './form';

const IST_MS = 5.5 * 3_600_000;

/** Date and time parts of a moment in India, whatever the computer's own time zone is. */
const istParts = (ms: number): { date: string; time: string } => {
  const iso = new Date(ms + IST_MS).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
};

export const formatIST = (iso: string): string =>
  new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

interface Props {
  /** Current schedule of the job, if any. */
  value?: string;
  /** Last date to apply (YYYY-MM-DD): the job cannot go live after it. */
  lastDate?: string;
  saving: boolean;
  onClose: () => void;
  onSchedule: (iso: string) => void;
}

/** Panel under the "Schedule" button: pick the India date and time when the job goes live by itself. */
export const SchedulePicker: React.FC<Props> = ({ value, lastDate, saving, onClose, onSchedule }) => {
  const [now] = useState(() => Date.now());
  const tomorrow = istParts(now + 86_400_000).date;
  const start = value ? istParts(new Date(value).getTime()) : { date: tomorrow, time: '09:00' };
  const [date, setDate] = useState(start.date);
  const [time, setTime] = useState(start.time);
  const [error, setError] = useState('');

  const quick = [
    { label: 'In 1 hour', ...istParts(now + 3_600_000) },
    { label: 'Tomorrow 9 AM', date: tomorrow, time: '09:00' },
    { label: 'Tomorrow 6 PM', date: tomorrow, time: '18:00' }
  ];

  const at = date && time ? new Date(`${date}T${time}:00+05:30`) : null;
  const valid = at !== null && !Number.isNaN(at.getTime());

  const submit = () => {
    if (!valid) return setError('Choose a date and a time.');
    if (at.getTime() < Date.now() + 60_000) return setError('Choose a time in the future.');
    if (lastDate && /^\d{4}-\d{2}-\d{2}$/.test(lastDate) && date > lastDate) return setError(`The last date to apply is ${lastDate}. Choose an earlier date.`);
    setError('');
    onSchedule(at.toISOString());
  };

  return (
    <div role="dialog" aria-label="Schedule publishing" className="bg-white rounded-2xl border border-violet-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
          <CalendarClock className="w-4 h-4 text-violet-600" /> When should this job go live?
        </p>
        <button type="button" onClick={onClose} aria-label="Close schedule" className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-bold text-slate-700">
          Date
          <input type="date" className={`${inputClass} mt-1`} value={date} min={istParts(now).date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Time (India)
          <input type="time" className={`${inputClass} mt-1`} value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-1.5 pb-1">
          {quick.map((q) => (
            <button key={q.label} type="button" onClick={() => { setDate(q.date); setTime(q.time); }} className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer">
              {q.label}
            </button>
          ))}
        </div>
        <button type="button" disabled={saving} onClick={submit} className={`${buttonClass.primary} ml-auto`}>
          {saving ? 'Saving…' : 'Save & schedule'}
        </button>
      </div>
      <p className="text-[11px] text-slate-500">
        {valid ? `Goes live by itself on ${formatIST(at.toISOString())}. ` : ''}Until then it is not on the website or in the sitemap.
      </p>
      {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
};

/** "Scheduled 26 Dec 2026, 9:00 am" chip, or why the last scheduled publish did not happen. */
export const ScheduleBadge: React.FC<{ job: { scheduledAt?: string; scheduleError?: string } }> = ({ job }) => {
  if (job.scheduledAt) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-[10px] font-bold">
        <CalendarClock className="w-3 h-3" /> Scheduled {formatIST(job.scheduledAt)}
      </span>
    );
  }
  return job.scheduleError ? <span className="block text-[11px] font-semibold text-rose-600">{job.scheduleError}</span> : null;
};
