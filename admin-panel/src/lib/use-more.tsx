import React, { useEffect, useRef, useState } from 'react';

/**
 * Draws a long list in steps: the first `step` items now, more when the end of the list comes near.
 * Drawing hundreds of rows at once made pages freeze.
 */
export function useMore<T>(items: T[], resetKey = '', step = 40): { visible: T[]; more: React.ReactNode } {
  const [count, setCount] = useState(step);
  const [last, setLast] = useState(resetKey);
  if (last !== resetKey) {
    setLast(resetKey);
    setCount(step);
  }
  const end = useRef<HTMLButtonElement>(null);
  const left = items.length - count;

  useEffect(() => {
    if (left <= 0 || !end.current) return;
    const seen = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setCount((c) => c + step), { rootMargin: '600px' });
    seen.observe(end.current);
    return () => seen.disconnect();
  }, [left, step]);

  return {
    visible: items.slice(0, count),
    more:
      left > 0 ? (
        <button ref={end} type="button" onClick={() => setCount((c) => c + step)} className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
          Show more ({left.toLocaleString('en-IN')} left)
        </button>
      ) : null
  };
}
