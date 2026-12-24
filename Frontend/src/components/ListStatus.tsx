import React from 'react';
import { ListSkeleton } from './skeletons';

/** Shown while the full job list downloads after a visitor picks a filter, or when that download failed. */
export default function ListStatus({ failed, onRetry, cards }: { failed: boolean; onRetry: () => void; cards?: boolean }) {
  if (!failed) return <ListSkeleton cards={cards} />;
  return (
    <div role="status" className="p-8 text-center text-xs font-bold text-slate-600">
      Could not load the jobs.{' '}
      <button type="button" onClick={onRetry} className="text-blue-700 underline cursor-pointer">Try again</button>
    </div>
  );
}
