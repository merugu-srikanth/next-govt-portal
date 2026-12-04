'use client';

import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

interface Props {
  minAge: number;
  maxAge: number;
  /** Date the age is counted on, as YYYY-MM-DD. */
  onDate: string;
  onDateLabel: string;
  categories: Array<{ category: string; upperAge: number }>;
}

function ageOn(birth: string, date: string): number {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [y, m, d] = date.split('-').map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

/** A quick estimate for the visitor. Nothing is sent anywhere. */
export default function AgeCheck({ minAge, maxAge, onDate, onDateLabel, categories }: Props) {
  const [birth, setBirth] = useState('');
  const [category, setCategory] = useState('');
  const upper = categories.find((c) => c.category === category)?.upperAge ?? maxAge;
  const age = birth ? ageOn(birth, onDate) : null;
  const fits = age !== null && age >= minAge && age <= upper;
  const field = 'min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm';

  return (
    <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-4 no-print">
      <p className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
        <Calculator className="h-4 w-4 text-blue-700" aria-hidden /> Check your age for this job
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Date of birth
          <input type="date" className={field} value={birth} max={onDate} onChange={(e) => setBirth(e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Category
          <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">General (no relaxation)</option>
            {categories.map((c) => <option key={c.category}>{c.category}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className={`mt-3 text-sm font-semibold ${age === null ? 'text-slate-500' : fits ? 'text-emerald-800' : 'text-rose-700'}`}>
        {age === null
          ? `Allowed range here: ${minAge} to ${upper} years.`
          : `You would be ${age} on ${onDateLabel}: ${fits ? 'within' : 'outside'} the ${minAge} to ${upper} year range.`}
      </p>
      <p className="mt-1 text-xs text-slate-500">Estimate only. The notification may count age on a different date.</p>
    </div>
  );
}
