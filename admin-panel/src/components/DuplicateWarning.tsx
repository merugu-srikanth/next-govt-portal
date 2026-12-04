import React from 'react';
import { Link } from 'react-router-dom';
import { Copy } from 'lucide-react';
import { PossibleDuplicate } from '../types';

export const DuplicateWarning: React.FC<{ items?: PossibleDuplicate[] }> = ({ items }) => {
  if (!items?.length) return null;
  return (
    <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-[11px] text-orange-900 space-y-0.5">
      <p className="font-bold flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> Possible duplicate</p>
      {items.map((d) => (
        <p key={d.id}>
          <Link className="underline font-semibold" to={`/jobs/${d.id}/edit`}>{d.title}</Link>
          {' '}({d.approvalStatus}) — {d.reasons.join(', ')}
        </p>
      ))}
    </div>
  );
};
