'use client';

import React, { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, X, XCircle } from 'lucide-react';
import { CONSENT_EVENT, PROFILE_EVENT, Profile, ageOn, currentProfile, getConsent, saveProfile } from '@/lib/visitor';

interface Props {
  minAge: number;
  maxAge: number;
  /** Date the age is counted on (YYYY-MM-DD). */
  onDate: string;
  onDateLabel: string;
  categories: Array<{ category: string; upperAge: number }>;
}

/**
 * On a job page: tells the visitor at once whether their saved date of birth fits this job's age limit.
 * If no date of birth is saved yet, asks for it once; every job page after that shows the answer.
 */
export default function AgeToast({ minAge, maxAge, onDate, onDateLabel, categories }: Props) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [dob, setDob] = useState('');

  useEffect(() => {
    const load = () => setProfile(currentProfile());
    const start = () => getConsent() && setReady(true);
    load();
    start();
    window.addEventListener(PROFILE_EVENT, load);
    window.addEventListener(CONSENT_EVENT, start);
    return () => {
      window.removeEventListener(PROFILE_EVENT, load);
      window.removeEventListener(CONSENT_EVENT, start);
    };
  }, []);

  // A result hides itself after 12 seconds; the question stays until answered or closed.
  useEffect(() => {
    if (!ready || !open || !profile?.dob) return;
    const t = window.setTimeout(() => setOpen(false), 12000);
    return () => window.clearTimeout(t);
  }, [ready, open, profile]);

  if (!ready || !open) return null;

  const close = () => setOpen(false);
  const shell =
    'ga-above-nav fixed inset-x-2 bottom-2 z-50 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[380px] rounded-2xl border bg-white p-4 shadow-2xl no-print';

  if (!profile?.dob) {
    return (
      <div role="status" className={`${shell} border-blue-200`}>
        <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 rounded-lg p-1 text-slate-500 hover:bg-slate-100">
          <X className="h-4 w-4" />
        </button>
        <p className="flex items-center gap-2 pr-6 text-sm font-bold text-slate-900">
          <CalendarCheck className="h-5 w-5 text-blue-700" aria-hidden /> Are you eligible by age?
        </p>
        <p className="mt-1 text-xs text-slate-600">Enter your date of birth once. We will check it on every job you open.</p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (dob) saveProfile({ dob });
          }}
        >
          <input
            type="date"
            required
            aria-label="Your date of birth"
            value={dob}
            min="1950-01-01"
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDob(e.target.value)}
            className="min-h-10 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <button type="submit" className="min-h-10 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800">
            Check
          </button>
        </form>
        <p className="mt-2 text-[11px] text-slate-500">Saved only on this device. Never sent to us.</p>
      </div>
    );
  }

  const { years, months } = ageOn(profile.dob, onDate);
  const upper = categories.find((c) => c.category === profile.category)?.upperAge ?? maxAge;
  const tooYoung = years < minAge;
  const fits = !tooYoung && years <= upper;
  const relaxed = !fits && !tooYoung ? categories.find((c) => years <= c.upperAge)?.category : undefined;
  const range = minAge > 0 ? `${minAge}–${upper} years` : `up to ${upper} years`;

  return (
    <div role="status" className={`${shell} ${fits ? 'border-emerald-300' : 'border-rose-300'}`}>
      <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 rounded-lg p-1 text-slate-500 hover:bg-slate-100">
        <X className="h-4 w-4" />
      </button>
      <p className={`flex items-center gap-2 pr-6 text-sm font-black ${fits ? 'text-emerald-700' : 'text-rose-700'}`}>
        {fits ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <XCircle className="h-5 w-5" aria-hidden />}
        {fits ? 'You are eligible by age' : 'Not eligible by age'}
      </p>
      <p className="mt-1 text-xs text-slate-700">
        Your age on {onDateLabel}: <b>{years} yrs{months ? ` ${months} m` : ''}</b>. Allowed: <b>{range}</b>
        {profile.category ? ` (${profile.category})` : ' (General)'}.
      </p>
      {relaxed && <p className="mt-1 text-xs text-slate-700">With <b>{relaxed}</b> age relaxation you may still be eligible.</p>}
      <div className="mt-2 flex items-center gap-3 text-xs font-semibold">
        <a href="#age-check" onClick={close} className="text-blue-700 hover:underline">Change date of birth / category</a>
        <button type="button" onClick={() => saveProfile(null)} className="text-slate-600 hover:underline">Forget it</button>
      </div>
    </div>
  );
}
