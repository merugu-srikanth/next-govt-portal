'use client';

import { useCallback, useMemo, useState } from 'react';
import type { JobNotification } from '@/types/job';

/** One download per page visit, shared by every list on the page. */
let download: Promise<JobNotification[]> | null = null;

function fetchAllJobs(): Promise<JobNotification[]> {
  download ??= fetch('/api/job-list')
    .then(async (res) => {
      if (!res.ok) throw new Error(`Job list failed (${res.status})`);
      return (await res.json()) as JobNotification[];
    })
    .catch((e) => {
      download = null; // allow another try
      throw e;
    });
  return download;
}

/**
 * Pages arrive with their first cards only, so they open fast on phones. The rest is downloaded when the
 * visitor filters, searches or asks for more. `ids` = the page's full list, in order (undefined = every job).
 */
export function useAllJobs(first: JobNotification[], ids?: string[], complete = false) {
  const [all, setAll] = useState<JobNotification[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    if (complete || all) return;
    setLoading(true);
    setFailed(false);
    fetchAllJobs()
      .then(setAll)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [complete, all]);

  const jobs = useMemo(() => {
    if (complete || !all) return first;
    if (!ids) return all;
    const byId = new Map(all.map((j) => [j.id, j]));
    return ids.map((id) => byId.get(id)).filter((j): j is JobNotification => Boolean(j));
  }, [first, ids, complete, all]);

  return { jobs, ready: complete || all !== null, loading, failed, load };
}
