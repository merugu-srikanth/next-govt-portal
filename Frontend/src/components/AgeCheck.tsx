'use client';

import React, { useEffect, useState } from 'react';
import { PROFILE_EVENT, currentProfile, saveProfile } from '@/lib/visitor';
import { Calculator, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import Dropdown from './app/Dropdown';

interface Props {
  minAge: number;
  maxAge: number;
  /** Date the age is counted on, as YYYY-MM-DD. */
  onDate: string;
  onDateLabel: string;
  categories: Array<{ category: string; upperAge: number }>;
}

/** Age in whole years and months on a date. */
function ageOn(birth: string, date: string): { years: number; months: number } {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [y, m, d] = date.split('-').map(Number);
  let months = (y - by) * 12 + (m - bm) - (d < bd ? 1 : 0);
  if (months < 0) months = 0;
  return { years: Math.floor(months / 12), months: months % 12 };
}

/** A short burst of confetti drawn on a temporary canvas; skipped for visitors who prefer less motion. */
function confetti() {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas.remove();
  ctx.scale(dpr, dpr);
  const colors = ['#16a34a', '#2563eb', '#f59e0b', '#db2777', '#0ea5e9', '#facc15'];
  const W = window.innerWidth;
  const H = window.innerHeight;
  const pieces = Array.from({ length: 160 }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
    const speed = 9 + Math.random() * 9;
    return {
      x: fromLeft ? 0 : W,
      y: H * 0.75,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length]
    };
  });
  const start = performance.now();
  const frame = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    for (const p of pieces) {
      p.vy += 0.25;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t / 3200);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (t < 3200) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

type Result = { years: number; months: number; upper: number; fits: boolean; tooYoung: boolean; betterCategory?: string };

/** A quick estimate for the visitor. Nothing is sent anywhere. */
export default function AgeCheck({ minAge, maxAge, onDate, onDateLabel, categories }: Props) {
  const [birth, setBirth] = useState('');
  const [category, setCategory] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');

  // Start from the date of birth / category saved on this device, and follow later changes.
  useEffect(() => {
    const load = () => {
      const p = currentProfile();
      setBirth(p?.dob || '');
      setCategory(p?.category && categories.some((c) => c.category === p.category) ? p.category : '');
      setResult(null);
    };
    load();
    window.addEventListener(PROFILE_EVENT, load);
    return () => window.removeEventListener(PROFILE_EVENT, load);
  }, [categories]);
  const upperFor = (c: string) => categories.find((x) => x.category === c)?.upperAge ?? maxAge;
  const field = 'min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200';

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birth) {
      setError('Please enter your date of birth.');
      setResult(null);
      return;
    }
    if (birth > onDate) {
      setError('Date of birth cannot be after the date age is counted on.');
      setResult(null);
      return;
    }
    setError('');
    saveProfile({ dob: birth, category: category || undefined });
    const { years, months } = ageOn(birth, onDate);
    const upper = upperFor(category);
    const tooYoung = years < minAge;
    const fits = !tooYoung && years <= upper;
    // Over the limit for this category: would another category's relaxation cover it?
    const betterCategory = !fits && !tooYoung ? categories.find((c) => years <= c.upperAge)?.category : undefined;
    setResult({ years, months, upper, fits, tooYoung, betterCategory });
    if (fits) confetti();
  };
  const reset = () => setResult(null);

  const box = result
    ? result.fits
      ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100'
      : 'border-rose-400 bg-rose-50/60'
    : 'border-dashed border-blue-200 bg-blue-50/50';

  return (
    <form id="age-check" onSubmit={check} className={`scroll-mt-24 rounded-2xl border-2 p-4 sm:p-5 transition-colors duration-300 no-print ${box}`}>
      <p className="flex items-center gap-2 text-base font-bold text-slate-900">
        <Calculator className="h-5 w-5 text-blue-700" aria-hidden /> Check your age for this job
      </p>
      <p className="mt-1 text-xs text-slate-600">
        Allowed age: <b>{minAge} to {maxAge} years</b> (General), counted on <b>{onDateLabel}</b>. Categories with relaxation get a higher upper limit.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-slate-700">
          Your date of birth
          <input
            type="date"
            className={field}
            value={birth}
            max={onDate}
            min="1950-01-01"
            onChange={(e) => {
              setBirth(e.target.value);
              reset();
            }}
          />
        </label>
        <div className="space-y-1 text-xs font-semibold text-slate-700">
          Your category
          <Dropdown
            label="Your category"
            className={field}
            value={category}
            onChange={(v) => {
              setCategory(v);
              reset();
            }}
            options={[
              { value: '', label: `General: up to ${maxAge} yrs` },
              ...categories.map((c) => ({ value: c.category, label: `${c.category}: up to ${c.upperAge} yrs` }))
            ]}
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white hover:bg-blue-800 sm:w-auto"
      >
        <CheckCircle2 className="h-4 w-4" aria-hidden /> Check eligibility
      </button>
      {error && <p className="mt-2 text-sm font-semibold text-rose-700">{error}</p>}

      <div role="status" aria-live="polite">
        {result && (
          <div className={`mt-4 rounded-xl border p-4 ${result.fits ? 'border-emerald-300 bg-white' : 'border-rose-200 bg-white'}`}>
            <p className={`flex items-center gap-2 text-lg font-black ${result.fits ? 'text-emerald-700' : 'text-rose-700'}`}>
              {result.fits ? <CheckCircle2 className="h-6 w-6" aria-hidden /> : <XCircle className="h-6 w-6" aria-hidden />}
              {result.fits ? 'Yes, you are eligible by age!' : 'Not eligible by age'}
            </p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-xs text-slate-500">Your age on {onDateLabel}</dt>
                <dd className="font-bold text-slate-900">
                  {result.years} years{result.months ? ` ${result.months} month${result.months === 1 ? '' : 's'}` : ''}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-xs text-slate-500">Allowed for {category || 'General'}</dt>
                <dd className="font-bold text-slate-900">{minAge} to {result.upper} years</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-xs text-slate-500">{result.fits ? 'Margin left' : result.tooYoung ? 'Short by' : 'Over by'}</dt>
                <dd className="font-bold text-slate-900">
                  {result.fits
                    ? `${result.upper - result.years} year${result.upper - result.years === 1 ? '' : 's'}`
                    : result.tooYoung
                      ? `${minAge - result.years} year${minAge - result.years === 1 ? '' : 's'}`
                      : `${result.years - result.upper} year${result.years - result.upper === 1 ? '' : 's'}`}
                </dd>
              </div>
            </dl>
            {result.betterCategory && (
              <p className="mt-2 text-sm text-slate-700">
                If you belong to <b>{result.betterCategory}</b>, its age relaxation covers your age. Pick it above and check again.
              </p>
            )}
            {result.fits && <p className="mt-2 text-sm text-slate-700">Next: check the qualification and the last date, then apply from the official link.</p>}
            <button type="button" onClick={() => { setBirth(''); setCategory(''); reset(); }} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Check another date
            </button>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500">Estimate only. Your date of birth is saved on this device (never sent to us) so every job can show your eligibility. Always confirm with the official notification.</p>
    </form>
  );
}
