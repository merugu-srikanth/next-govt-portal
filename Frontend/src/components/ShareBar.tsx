'use client';

import React from 'react';
import { JobNotification } from '@/types/job';
import { useSiteSettings } from './SiteSettingsProvider';

export default function ShareBar({ job, url }: { job: JobNotification; url: string }) {
  const { marketing } = useSiteSettings();
  const { share } = marketing;
  if (!share.enabled) return null;

  const message = (job.marketing?.shareMessage || share.messageTemplate)
    .replace('{title}', job.title)
    .replace('{lastDate}', job.lastDateToApply || 'see notification');

  const tagged = (source: string) => {
    const u = new URL(url);
    u.searchParams.set('utm_source', source);
    u.searchParams.set('utm_medium', 'social');
    u.searchParams.set('utm_campaign', job.marketing?.utmCampaign || share.utmCampaign || 'job_share');
    return u.toString();
  };
  const enc = encodeURIComponent;
  const targets = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${message}\n${tagged('whatsapp')}`)}`, color: 'bg-emerald-800' },
    { label: 'Telegram', href: `https://t.me/share/url?url=${enc(tagged('telegram'))}&text=${enc(message)}`, color: 'bg-sky-800' },
    { label: 'X', href: `https://twitter.com/intent/tweet?text=${enc(message)}&url=${enc(tagged('x'))}`, color: 'bg-slate-900' },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(tagged('facebook'))}`, color: 'bg-blue-700' }
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      <span className="text-xs font-bold text-slate-500">Share:</span>
      {targets.map((t) => (
        <a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer" data-track="share" data-label={t.label}
          className={`text-xs font-bold text-white px-3 py-1.5 rounded-lg ${t.color}`}>
          {t.label}
        </a>
      ))}
    </div>
  );
}
