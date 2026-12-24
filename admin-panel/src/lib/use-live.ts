import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import { ApiResponse } from '../types';

/**
 * Loads one API answer for a page. The last known answer is shown at once and replaced by the fresh one;
 * `loading` is true only when there is nothing to show yet.
 *
 * `change` edits the shown data immediately (a job approved, a row deleted) while the server saves.
 * It returns an undo for when the server refuses.
 *
 * @param key everything the request depends on (filters, page). A new key loads again.
 */
export function useLive<T>(request: () => Promise<ApiResponse<T>>, key = '') {
  const [answer, setAnswer] = useState<{ key: string; res: ApiResponse<T> } | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(true);
  const latest = useRef({ request, key });
  latest.current = { request, key };
  /** Only the newest request (or edit) may change what is shown. */
  const turn = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const remembered = useMemo(() => api.lastAnswer(request), [key]);
  const res = answer?.key === key ? answer.res : remembered;
  const shown = useRef(res);
  shown.current = res;

  const reload = useCallback(async () => {
    const mine = ++turn.current;
    const { request: ask, key: forKey } = latest.current;
    setRefreshing(true);
    try {
      const fresh = await ask();
      if (mine !== turn.current) return;
      setAnswer({ key: forKey, res: fresh });
      setError('');
    } catch (e) {
      if (mine === turn.current) setError(e instanceof Error ? e.message : 'Could not load');
    } finally {
      if (mine === turn.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    return () => {
      turn.current++;
    };
  }, [key, reload]);

  const change = useCallback((edit: (data: T) => T, meta?: (m: NonNullable<ApiResponse<T>['meta']>) => ApiResponse<T>['meta']) => {
    const before = shown.current;
    if (!before) return () => {};
    turn.current++; // an older list still on its way must not undo this edit
    setRefreshing(false);
    const forKey = latest.current.key;
    const next = { ...before, data: edit(before.data), ...(before.meta && meta ? { meta: meta(before.meta) } : {}) };
    shown.current = next;
    setAnswer({ key: forKey, res: next });
    return () => setAnswer((now) => (now && now.key !== forKey ? now : { key: forKey, res: before }));
  }, []);

  return { data: res?.data, meta: res?.meta, loading: !res && !error, refreshing, error, reload, change };
}

/** The value after typing has stopped for a moment. */
export function useDebounced<T>(value: T, ms = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return settled;
}
