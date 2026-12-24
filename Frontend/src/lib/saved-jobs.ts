'use client';

import { useSyncExternalStore } from 'react';

/** Jobs a visitor saved. They stay in this browser only (localStorage): no login, nothing is sent anywhere. */
export interface SavedJob {
  slug: string;
  title: string;
  organization: string;
  department: string;
  state?: string;
  totalVacancies?: number;
  lastDateToApply?: string;
  savedAt: number;
}

const KEY = 'gca_saved_jobs';
const MAX = 200;
const NONE: SavedJob[] = [];

/** Opens the saved jobs panel from anywhere on the page. */
export const SAVED_EVENT = 'gca:open-saved';
export const openSavedJobs = () => window.dispatchEvent(new Event(SAVED_EVENT));

let cache: SavedJob[] | null = null;
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((l) => l());

function read(): SavedJob[] {
  if (cache) return cache;
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) || '[]');
    cache = Array.isArray(list) ? list.filter((j) => j && typeof j.slug === 'string' && typeof j.title === 'string') : NONE;
  } catch {
    cache = NONE;
  }
  return cache;
}

/** Returns false when the browser refuses storage (private mode, full); the choice then lasts for this visit only. */
function write(next: SavedJob[]): boolean {
  cache = next;
  let kept = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    kept = false;
  }
  announce();
  return kept;
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  cache = null;
  announce();
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener('storage', onStorage);
      cache = null;
    }
  };
}

export function useSavedJobs(): SavedJob[] {
  return useSyncExternalStore(subscribe, read, () => NONE);
}

export function useIsSaved(slug: string): boolean {
  return useSyncExternalStore(subscribe, () => read().some((j) => j.slug === slug), () => false);
}

export function toggleSavedJob(job: Omit<SavedJob, 'savedAt'>) {
  const list = read();
  write(list.some((j) => j.slug === job.slug) ? list.filter((j) => j.slug !== job.slug) : [{ ...job, savedAt: Date.now() }, ...list].slice(0, MAX));
}

export function removeSavedJob(slug: string) {
  write(read().filter((j) => j.slug !== slug));
}

/** Keeps a saved entry correct when the visitor opens the job again after its dates or posts changed. */
export function refreshSavedJob(job: Omit<SavedJob, 'savedAt'>) {
  const list = read();
  const old = list.find((j) => j.slug === job.slug);
  if (!old) return;
  if (old.title === job.title && old.lastDateToApply === job.lastDateToApply && old.totalVacancies === job.totalVacancies) return;
  write(list.map((j) => (j.slug === job.slug ? { ...job, savedAt: j.savedAt } : j)));
}
