import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AiFieldProps, AiTools } from './AiTools';

export const inputClass =
  'w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden';

export const buttonClass = {
  primary: 'px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 cursor-pointer',
  success: 'px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 cursor-pointer',
  plain: 'px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 disabled:opacity-50 cursor-pointer',
  danger: 'px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer'
};

export const Card: React.FC<{ title?: string; hint?: string; ai?: AiFieldProps; children: React.ReactNode }> = ({ title, hint, ai, children }) => (
  <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
    {title && (
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
        </div>
        {ai && <AiTools {...ai} label={title} />}
      </div>
    )}
    {children}
  </section>
);

export const Field: React.FC<{ label: string; hint?: string; wide?: boolean; ai?: AiFieldProps; children: React.ReactNode }> = ({
  label, hint, wide, ai, children
}) =>
  ai ? (
    // A div, not a label: the AI buttons must not become the label's control.
    <div className={`block space-y-1 ${wide ? 'md:col-span-2' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="block text-xs font-bold text-slate-700">{label}</span>
        <AiTools {...ai} label={label.replace(/\s*\*$/, '').replace(/\s*\(\d+\/\d+\)$/, '')} />
      </div>
      {children}
      {hint && <span className="block text-[10px] text-slate-400">{hint}</span>}
    </div>
  ) : (
  <label className={`block space-y-1 ${wide ? 'md:col-span-2' : ''}`}>
    <span className="block text-xs font-bold text-slate-700">{label}</span>
    {children}
    {hint && <span className="block text-[10px] text-slate-400">{hint}</span>}
  </label>
  );

export const Grid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
);

/** One item per line. Blank lines are dropped when saved. */
export const LinesInput: React.FC<{ value: string[]; onChange: (v: string[]) => void; rows?: number; placeholder?: string }> = ({
  value, onChange, rows = 4, placeholder
}) => (
  <textarea
    className={inputClass}
    rows={rows}
    placeholder={placeholder}
    value={value.join('\n')}
    onChange={(e) => onChange(e.target.value.split('\n'))}
  />
);

export interface Column<T> {
  key: keyof T & string;
  label: string;
  type?: 'text' | 'number' | 'date';
  grow?: boolean;
}

export function RowsEditor<T extends object>({
  rows, columns, blank, onChange
}: {
  rows: T[];
  columns: Column<T>[];
  blank: T;
  onChange: (rows: T[]) => void;
}) {
  const set = (index: number, key: string, value: string | number) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, [key]: value } : r)));

  return (
    <div className="space-y-2">
      {rows.length === 0 && <p className="text-[11px] text-slate-400">No rows yet.</p>}
      {rows.map((row, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          {columns.map((c) => (
            <input
              key={c.key}
              aria-label={`${c.label} ${i + 1}`}
              placeholder={c.label}
              type={c.type || 'text'}
              className={`${inputClass} ${c.grow ? 'flex-[2]' : 'flex-1'} min-w-[110px] w-auto`}
              value={String((row as Record<string, unknown>)[c.key] ?? '')}
              onChange={(e) => set(i, c.key, c.type === 'number' ? Number(e.target.value) : e.target.value)}
            />
          ))}
          <button type="button" aria-label="Remove row" className={buttonClass.danger} onClick={() => onChange(rows.filter((_, x) => x !== i))}>
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <button type="button" className={`${buttonClass.plain} inline-flex items-center gap-1`} onClick={() => onChange([...rows, { ...blank }])}>
        <Plus className="w-3.5 h-3.5" /> Add row
      </button>
    </div>
  );
}
