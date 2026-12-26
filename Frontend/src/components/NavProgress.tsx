'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { PageSkeleton } from './skeletons';
import { PAGE_LOAD_EVENT } from './skeletons/page-load';
import { setLinkVisit } from '@/lib/link-visit';

/**
 * From the tap on a link of this site until the new page is shown: a thin bar at the top and a skeleton of that page.
 * Done here and not with loading.tsx files: those send "200 OK" before the server knows that a page does not exist.
 */
export default function NavProgress() {
  const pathname = usePathname();
  const [load, setLoad] = useState<{ from: string; to: string; top: number } | null>(null);
  // The new page is here: forget the load. Kept, it would match again after Back and cover the finished page.
  if (load && load.from !== pathname) setLoad(null);
  const active = load !== null && load.from === pathname;

  useEffect(() => {
    const start = (href: string) => {
      const to = new URL(href, window.location.href);
      if (to.origin !== window.location.origin || to.pathname === window.location.pathname) return;
      setLinkVisit(!to.hash);
      delete document.documentElement.dataset.nav; // bring the header back, see use-auto-hide-header.ts
      const bar = document.querySelector('.ga-header')?.getBoundingClientRect();
      setLoad({ from: window.location.pathname, to: to.pathname, top: bar ? Math.max(bar.bottom, bar.height) : 0 });
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a?.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      start(a.href);
    };
    const onEvent = (e: Event) => start((e as CustomEvent<string>).detail);
    // Coming back to a page the browser kept: nothing is loading any more
    const onShow = (e: PageTransitionEvent) => e.persisted && setLoad(null);
    const onBack = () => {
      setLinkVisit(false);
      setLoad(null);
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onBack, true);
    window.addEventListener(PAGE_LOAD_EVENT, onEvent);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onBack, true);
      window.removeEventListener(PAGE_LOAD_EVENT, onEvent);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setLoad(null), 12000);
    return () => clearTimeout(t);
  }, [active, load]);

  return active ? (
    <>
      <div role="progressbar" aria-label="Loading page" className="nav-progress" />
      <PageSkeleton path={load.to} top={load.top} />
    </>
  ) : null;
}
