'use client';

import { useEffect } from 'react';

/**
 * Reading space: the header slides away while the visitor scrolls down and comes back as soon as they scroll up.
 * It sets data-nav="hidden" on <html>; portal-ui.css moves the header and the cards that stick below it.
 */
export function useAutoHideHeader() {
  useEffect(() => {
    const root = document.documentElement;
    const show = () => delete root.dataset.nav;
    // A menu, the search box or keyboard focus inside the header keeps it on screen
    const inUse = () => document.querySelector('.ga-header :is(:focus-visible, [data-open], [aria-expanded="true"], .ga-drawer), .sk-screen');
    let last = window.scrollY;

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const moved = y - last;
      if (y < 100) show();
      else if (Math.abs(moved) < 8) return; // small shakes of the finger
      else if (moved < 0) {
        // The bounce at the very end of a page is not a scroll up
        if (y + window.innerHeight < root.scrollHeight - 4) show();
      } else if (!inUse()) root.dataset.nav = 'hidden';
      last = y;
    };
    const onFocus = (e: FocusEvent) => (e.target as Element | null)?.closest?.('.ga-header') && show();

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocus);
      show();
    };
  }, []);
}
