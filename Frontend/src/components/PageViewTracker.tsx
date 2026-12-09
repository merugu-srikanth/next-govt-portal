'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';

const SEEN_KEY = 'gca_seen_pages';
const DAY_KEY = 'gca_last_visit_day';

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Counts page opens for the admin "Page Views" report: one count per page per visit (tab session),
 * plus whether this device is seeing the page for the first time. Only the page address and title
 * are sent; no cookies, names or personal data.
 */
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || typeof window === 'undefined') return;
    const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const timer = window.setTimeout(() => {
      try {
        const sessionKey = `gca_pv:${path}`;
        if (sessionStorage.getItem(sessionKey)) return;
        sessionStorage.setItem(sessionKey, '1');

        let seen: string[] = [];
        try {
          seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
        } catch {
          seen = [];
        }
        const unique = !seen.includes(path);
        if (unique) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, path].slice(-400)));

        const day = todayIST();
        const newVisitor = localStorage.getItem(DAY_KEY) !== day;
        if (newVisitor) localStorage.setItem(DAY_KEY, day);

        fetch(`${SITE_CONFIG.apiUrl}/public/pageview`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path, title: document.title.slice(0, 160), unique, newVisitor }),
          keepalive: true
        }).catch(() => undefined);
      } catch {
        /* storage blocked: skip counting */
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
