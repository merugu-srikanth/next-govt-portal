'use client';

import React, { useEffect } from 'react';
import { useSiteSettings } from './SiteSettingsProvider';

interface AdSlotProps {
  position: 'top' | 'middle' | 'bottom';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/** Ad unit configured under Admin > Marketing & Ads. Renders nothing until configured. */
export default function AdSlot({ position, className = '' }: AdSlotProps) {
  const { marketing } = useSiteSettings();
  const { ads } = marketing;
  const slotId = { top: ads.jobTopSlot, middle: ads.jobMiddleSlot, bottom: ads.jobBottomSlot }[position];
  const shouldRender = Boolean(ads.enabled && ads.clientId && slotId);

  useEffect(() => {
    if (!shouldRender) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors during React strict mode re-renders
    }
  }, [shouldRender, slotId]);

  if (!shouldRender) return null;

  return (
    <aside aria-label="Advertisement" className={`my-8 min-h-[90px] overflow-hidden border-y border-slate-100 py-4 text-center no-print ${className}`}>
      <p className="mb-2 text-[10px] font-medium uppercase tracking-widest text-slate-400">Advertisement</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ads.clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
