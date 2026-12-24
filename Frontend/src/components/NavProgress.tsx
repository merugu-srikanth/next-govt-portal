'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** Thin bar at the top as soon as a link on this site is tapped, until the new page is shown. */
export default function NavProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState<string | null>(null);
  const active = from !== null && from === pathname;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const to = new URL(a.href, window.location.href);
      if (to.origin === window.location.origin && to.pathname !== window.location.pathname) setFrom(window.location.pathname);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setFrom(null), 12000);
    return () => clearTimeout(t);
  }, [active]);

  return active ? <div role="progressbar" aria-label="Loading page" className="nav-progress" /> : null;
}
