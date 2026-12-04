'use client';

import { useEffect } from 'react';

type Tracker = (...args: unknown[]) => void;

/** Sends an analytics event for any clicked element marked with data-track. */
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = (event.target as HTMLElement).closest<HTMLElement>('[data-track]');
      if (!el) return;
      const name = el.dataset.track as string;
      const params = { label: el.dataset.label || el.textContent?.trim().slice(0, 80), page: window.location.pathname };
      const w = window as unknown as { gtag?: Tracker; fbq?: Tracker; dataLayer?: unknown[] };
      if (w.gtag) w.gtag('event', name, params);
      else w.dataLayer?.push({ event: name, ...params });
      w.fbq?.('trackCustom', name, params);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
