'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import { CONSENT_EVENT, alertsPopupSkipped, getConsent, isSubscribed, skipAlertsPopup } from '@/lib/visitor';

const DELAY_MS = 5000;

/**
 * Invites the visitor to turn on free job alerts 5 seconds after they arrive.
 * Waits for the cookie choice first, never shows on the alerts page itself or to subscribers,
 * and after "Skip" stays away for 3 days. On phones it is a small bottom sheet, not a full-screen block.
 */
export default function JobAlertsPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname?.startsWith('/job-alerts')) return;
    let timer: number | undefined;
    const arm = () => {
      if (timer || !getConsent() || isSubscribed() || alertsPopupSkipped()) return;
      if (sessionStorage.getItem('gca_alerts_popup_seen')) return;
      timer = window.setTimeout(() => {
        sessionStorage.setItem('gca_alerts_popup_seen', '1');
        setOpen(true);
      }, DELAY_MS);
    };
    arm();
    window.addEventListener(CONSENT_EVENT, arm);
    return () => {
      window.removeEventListener(CONSENT_EVENT, arm);
      if (timer) window.clearTimeout(timer);
    };
  }, [pathname]);

  const close = () => {
    skipAlertsPopup();
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const shut = () => {
      skipAlertsPopup();
      setOpen(false);
    };
    skipRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && shut();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4 no-print" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="alerts-popup-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
          <X className="h-5 w-5" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <BellRing className="h-6 w-6" aria-hidden />
        </div>
        <h2 id="alerts-popup-title" className="mt-3 text-lg font-black text-slate-900 sm:text-xl">
          Never miss a government job
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Get free alerts only for jobs that match your qualification, state and interest.
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
          {['Phone / browser notifications, WhatsApp or email', 'Only official, verified notifications', 'No spam. Stop anytime.'].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {t}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
          <Link
            href="/job-alerts"
            onClick={() => {
              skipAlertsPopup();
              setOpen(false);
            }}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-4 text-sm font-bold text-white hover:bg-amber-800"
          >
            <BellRing className="h-4 w-4" aria-hidden /> Get Free Alerts
          </Link>
          <button
            ref={skipRef}
            type="button"
            onClick={close}
            className="min-h-11 flex-1 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
