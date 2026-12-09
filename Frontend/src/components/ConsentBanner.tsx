'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';
import { CONSENT_EVENT, CONSENT_OPEN_EVENT, Consent, getConsent, saveConsent } from '@/lib/visitor';

type Choices = Pick<Consent, 'analytics' | 'ads' | 'preferences'>;

const OPTIONS: Array<{ key: keyof Choices; label: string; help: string }> = [
  { key: 'preferences', label: 'Remember my choices', help: 'Keeps your date of birth for age checks on this device.' },
  { key: 'analytics', label: 'Visitor statistics', help: 'Anonymous counts that show us which pages help people.' },
  { key: 'ads', label: 'Personalised ads', help: 'If off, any ads you see are not based on your interests.' }
];

/**
 * Terms & cookie choice for visitors: Accept all, choose some (partial), or Decline.
 * The choice is saved on this device and can be changed from the footer at any time.
 */
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState<Choices>({ analytics: true, ads: true, preferences: true });

  useEffect(() => {
    const init = () => {
      const saved = getConsent();
      if (!saved) setOpen(true);
      else setChoices({ analytics: saved.analytics, ads: saved.ads, preferences: saved.preferences });
    };
    init();
    const reopen = () => {
      const c = getConsent();
      if (c) setChoices({ analytics: c.analytics, ads: c.ads, preferences: c.preferences });
      setCustom(true);
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const finish = (c: Choices, choice: Consent['choice']) => {
    saveConsent({ ...c, choice });
    setOpen(false);
    setCustom(false);
  };
  const acceptAll = () => finish({ analytics: true, ads: true, preferences: true }, 'all');
  const decline = () => finish({ analytics: false, ads: false, preferences: false }, 'none');
  const saveSome = () => {
    const all = choices.analytics && choices.ads && choices.preferences;
    const none = !choices.analytics && !choices.ads && !choices.preferences;
    finish(choices, all ? 'all' : none ? 'none' : 'partial');
  };

  return (
    <div
      role="dialog"
      aria-label="Terms and cookie choices"
      className="fixed inset-x-0 bottom-0 z-[60] p-2 sm:p-4 no-print"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-bold text-slate-900">Your privacy, your choice</p>
            <p className="text-xs leading-5 text-slate-600">
              By using this site you agree to our{' '}
              <Link href="/terms-and-conditions" className="font-semibold text-blue-700 underline">Terms</Link> and{' '}
              <Link href="/privacy-policy" className="font-semibold text-blue-700 underline">Privacy Policy</Link>. We use a few
              cookies and this device&apos;s storage. Essential ones always run; you choose the rest.
            </p>
          </div>
          {custom && getConsent() && (
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {custom && (
          <ul className="mt-3 space-y-2">
            <li className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2">
              <span>
                <span className="block text-xs font-bold text-slate-900">Essential</span>
                <span className="block text-[11px] text-slate-600">Needed for the site to work. Always on.</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-700">Always on</span>
            </li>
            {OPTIONS.map((o) => (
              <li key={o.key} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2">
                <label htmlFor={`consent-${o.key}`} className="min-w-0">
                  <span className="block text-xs font-bold text-slate-900">{o.label}</span>
                  <span className="block text-[11px] text-slate-600">{o.help}</span>
                </label>
                <input
                  id={`consent-${o.key}`}
                  type="checkbox"
                  className="h-5 w-5 shrink-0 accent-blue-700"
                  checked={choices[o.key]}
                  onChange={(e) => setChoices((c) => ({ ...c, [o.key]: e.target.checked }))}
                />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={decline} className="min-h-10 rounded-xl border border-slate-300 px-4 text-xs font-bold text-slate-800 hover:bg-slate-50">
            Decline
          </button>
          {custom ? (
            <button type="button" onClick={saveSome} className="min-h-10 rounded-xl border border-blue-700 px-4 text-xs font-bold text-blue-800 hover:bg-blue-50">
              Save my choices
            </button>
          ) : (
            <button type="button" onClick={() => setCustom(true)} className="min-h-10 rounded-xl border border-blue-700 px-4 text-xs font-bold text-blue-800 hover:bg-blue-50">
              Accept some
            </button>
          )}
          <button type="button" onClick={acceptAll} className="min-h-10 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white hover:bg-blue-800">
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that reopens the choices. */
export function ConsentSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}

/** Renders its children (e.g. analytics tags) only after the visitor allowed that kind of cookie. */
export function ConsentGate({ kind, children }: { kind: 'analytics' | 'ads'; children: React.ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const check = () => setAllowed(Boolean(getConsent()?.[kind]));
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, [kind]);
  return allowed ? <>{children}</> : null;
}

/** Ads stay non-personalised unless the visitor allowed personalised ads. */
export function AdsConsentFlag() {
  useEffect(() => {
    const apply = () => {
      const w = window as unknown as { adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number } };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.requestNonPersonalizedAds = getConsent()?.ads ? 0 : 1;
    };
    apply();
    window.addEventListener(CONSENT_EVENT, apply);
    return () => window.removeEventListener(CONSENT_EVENT, apply);
  }, []);
  return null;
}
