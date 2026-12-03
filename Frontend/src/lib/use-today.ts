'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Returns the start-of-day UTC epoch in ms on the client and null during SSR,
 * avoiding React hydration mismatches and React 19 purity/effect lint rules.
 */
export function useTodayEpochMs(): number | null {
  return useSyncExternalStore(
    emptySubscribe,
    () => Math.floor(Date.now() / 86400000) * 86400000,
    () => null
  );
}
