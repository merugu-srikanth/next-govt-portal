import React from 'react';
import Link from 'next/link';
import { BellRing, ArrowRight, Check } from 'lucide-react';

/** Invites candidates to the free job alerts page. `sidebar` = small card, `inline` = wide box on job pages. */
export default function JobAlertsCta({ variant = 'inline' }: { variant?: 'sidebar' | 'inline' }) {
  if (variant === 'sidebar') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white shadow-2xs p-4 text-center space-y-2.5">
        <div className="w-11 h-11 mx-auto rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
          <BellRing className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-extrabold text-slate-900 text-sm leading-tight">Get Free Job Alerts</h2>
          <p className="text-[11px] text-slate-600 leading-snug mt-1">
            Only jobs that match your qualification and state. Instant notification, no spam.
          </p>
        </div>
        <ul className="ga-alert-points">
          {[
            'Choose your state, qualification and department',
            'Get alerts on your phone, WhatsApp or email',
            'Each alert opens the full job details with the last date',
            'Stop the alerts any time you want'
          ].map((t) => (
            <li key={t}><Check aria-hidden /> {t}</li>
          ))}
        </ul>
        <Link
          href="/job-alerts"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          <BellRing className="w-3.5 h-3.5" />
          <span>Activate Free Alerts</span>
        </Link>
      </div>
    );
  }

  return (
    <aside
      aria-label="Free job alerts"
      className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3"
    >
      <div className="w-10 h-10 shrink-0 rounded-full bg-amber-500 text-white flex items-center justify-center">
        <BellRing className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-extrabold text-slate-900">Want alerts for jobs like this?</p>
        <p className="text-xs text-slate-600 mt-0.5">
          Free, instant notifications only for jobs that match your qualification, state and department. No spam.
        </p>
      </div>
      <Link
        href="/job-alerts"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-xl shadow-xs transition shrink-0"
      >
        Get Free Alerts <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </aside>
  );
}
