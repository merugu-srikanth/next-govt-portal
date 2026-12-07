import React from 'react';
import { JobUpdate, JobUpdates, UPDATE_KINDS, UpdateKind } from '../types';
import { inputClass } from './form';

const STATUS_LABEL: Record<string, string> = {
  '': 'Not set (hidden)',
  not_released: 'Not released yet',
  released: 'Released',
  not_applicable: 'Not applicable'
};

export const statusChip = (u?: JobUpdate) => {
  if (!u) return <span className="text-[10px] text-slate-300">—</span>;
  const cls =
    u.status === 'released' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : u.status === 'not_released' ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-slate-50 text-slate-500 border-slate-200';
  return <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border whitespace-nowrap ${cls}`}>{STATUS_LABEL[u.status]}</span>;
};

/** Admit card, answer key, result and syllabus of one job, each with status, link, date and note. */
export const UpdatesEditor: React.FC<{ value: JobUpdates; onChange: (v: JobUpdates) => void }> = ({ value, onChange }) => {
  const setKind = (kind: UpdateKind, patch: Partial<JobUpdate> | null) => {
    const next = { ...value };
    if (patch === null) delete next[kind];
    else next[kind] = { status: 'not_released', ...value[kind], ...patch };
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {UPDATE_KINDS.map(({ key, label }) => {
        const u = value[key];
        const needsLink = u?.status === 'released' && !u.url;
        return (
          <div key={key} className="grid grid-cols-1 md:grid-cols-[170px_170px_1fr_140px] gap-2 items-start p-3 rounded-xl border border-slate-200">
            <p className="text-xs font-bold text-slate-800 pt-2">{label}</p>
            <select
              aria-label={`${label} status`}
              className={inputClass}
              value={u?.status || ''}
              onChange={(e) => setKind(key, e.target.value ? { status: e.target.value as JobUpdate['status'] } : null)}
            >
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <div className="space-y-1">
              <input
                aria-label={`${label} link`}
                className={`${inputClass} ${needsLink ? 'border-rose-300' : ''}`}
                type="url"
                placeholder="Official download link (https://...)"
                disabled={!u || u.status === 'not_applicable'}
                value={u?.url || ''}
                onChange={(e) => setKind(key, { url: e.target.value })}
              />
              <input
                aria-label={`${label} note`}
                className={inputClass}
                placeholder="Note for candidates (optional), e.g. Expected in March"
                disabled={!u}
                value={u?.note || ''}
                onChange={(e) => setKind(key, { note: e.target.value })}
              />
              {needsLink && <p className="text-[10px] text-rose-600">Add the official link; without it this is saved as Not released.</p>}
            </div>
            <input
              aria-label={`${label} date`}
              className={inputClass}
              type="date"
              disabled={!u || u.status === 'not_applicable'}
              value={u?.date || ''}
              onChange={(e) => setKind(key, { date: e.target.value })}
            />
          </div>
        );
      })}
      <p className="text-[11px] text-slate-500">
        Not set: the row is hidden on the website. Not released: visitors see “Not released yet”. Released: visitors get the download link and the job appears on the admit card, answer key, result or syllabus page.
      </p>
    </div>
  );
};
