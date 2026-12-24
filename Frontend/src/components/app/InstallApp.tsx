'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Share, X } from 'lucide-react';
import { installApp, useInstallMode } from '@/lib/install-app';
import { getConsent } from '@/lib/visitor';

const LATER_KEY = 'gca_install_later';
const DELAY_MS = 20000;
const LATER_DAYS = 14;

const askedLately = () => {
  try {
    return Date.now() - Number(localStorage.getItem(LATER_KEY) || 0) < LATER_DAYS * 86400000;
  } catch {
    return true;
  }
};
const notNow = () => {
  try {
    localStorage.setItem(LATER_KEY, String(Date.now()));
  } catch {
    /* storage blocked */
  }
};

/** "Install app" line inside a menu. Shows nothing where the app cannot be installed or already is. */
export function InstallMenuItem({ className }: { className: string }) {
  const mode = useInstallMode();
  const [help, setHelp] = useState(false);
  if (!mode) return null;
  return (
    <>
      <button type="button" className={className} aria-expanded={mode === 'ios' ? help : undefined} onClick={() => (mode === 'ios' ? setHelp((v) => !v) : installApp())}>
        <Download className="w-4 h-4 shrink-0" aria-hidden /> <span>Install app</span>
      </button>
      {help && <p className="ga-install-help">In Safari, tap Share, then “Add to Home Screen”.</p>}
    </>
  );
}

/** Small card, once in two weeks, after the visitor has read for a while. Never on top of another popup. */
export function InstallCard() {
  const mode = useInstallMode();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Job pages already ask for the age there
    if (!mode || open || pathname.startsWith('/jobs/') || askedLately()) return;
    const t = setInterval(() => {
      if (!getConsent() || document.querySelector('[role="dialog"], dialog[open], .sk-screen')) return;
      setOpen(true);
    }, DELAY_MS);
    return () => clearInterval(t);
  }, [mode, open, pathname]);

  if (!mode || !open) return null;
  const close = () => {
    notNow();
    setOpen(false);
  };

  return (
    <section aria-label="Install the app" className="ga-install no-print">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/icon-192.png" alt="" width={46} height={46} />
      <div>
        <b>Install the app</b>
        <p>{mode === 'ios' ? <>Tap <Share aria-hidden /> Share, then “Add to Home Screen”.</> : 'Open govt jobs from your home screen in one tap.'}</p>
      </div>
      {mode === 'prompt' && (
        <button type="button" className="ga-install-yes" onClick={() => { close(); installApp(); }}>Install</button>
      )}
      <button type="button" className="ga-install-no" aria-label="Not now" onClick={close}><X aria-hidden /></button>
    </section>
  );
}
