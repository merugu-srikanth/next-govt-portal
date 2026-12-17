import React from 'react';
import { Search, Sparkles } from 'lucide-react';
import type { JobNotification } from '../types';

const tone = (good: boolean, some: boolean) =>
  good ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : some ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-rose-50 text-rose-700 border-rose-200';

/** "SEO 80%" and "Humanised 2/3" chips for admin job lists. Hover shows what is missing. */
export const ReviewBadges: React.FC<{ job: JobNotification }> = ({ job }) => {
  const seo = job.seoCheck;
  const hum = job.humanised;
  if (!seo && !hum) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {seo && (
        <span
          title={seo.missing.length ? `SEO to fix:\n• ${seo.missing.join('\n• ')}` : 'SEO complete'}
          className={`inline-flex items-center gap-0.5 px-1.5 py-px rounded border text-[10px] font-bold ${tone(seo.score === 100, seo.score >= 60)}`}
        >
          <Search className="w-3 h-3" /> SEO {seo.score}%
        </span>
      )}
      {hum && (
        <span
          title={
            hum.total === 0
              ? 'No summary, description or note to humanise yet'
              : hum.pending.length
                ? `Not humanised yet:\n• ${hum.pending.join('\n• ')}`
                : 'Summary, description and note are humanised'
          }
          className={`inline-flex items-center gap-0.5 px-1.5 py-px rounded border text-[10px] font-bold ${
            hum.total === 0 ? 'bg-slate-100 text-slate-500 border-slate-200' : tone(hum.done === hum.total, hum.done > 0)
          }`}
        >
          <Sparkles className="w-3 h-3" />
          {hum.total === 0 ? 'Humanise —' : hum.done === hum.total ? 'Humanised' : hum.done === 0 ? 'Not humanised' : `Humanised ${hum.done}/${hum.total}`}
        </span>
      )}
    </span>
  );
};
