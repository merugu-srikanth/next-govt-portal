import React from 'react';
import { Loader2 } from 'lucide-react';

/** Shown while the full job list downloads after a visitor picks a filter, or when that download failed. */
export default function ListStatus({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  return (
    <div role="status" className="p-8 text-center text-xs font-bold text-slate-600">
      {failed ? (
        <>
          Could not load the jobs.{' '}
          <button type="button" onClick={onRetry} className="text-blue-700 underline cursor-pointer">Try again</button>
        </>
      ) : (
        <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading jobs…</span>
      )}
    </div>
  );
}
