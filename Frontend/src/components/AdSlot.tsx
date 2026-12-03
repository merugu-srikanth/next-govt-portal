'use client';

import React, { useEffect } from 'react';

interface AdSlotProps {
  slotId?: string;
  format?: 'horizontal' | 'rectangle' | 'in-feed';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export default function AdSlot({
  slotId,
  format = 'horizontal',
  className = ''
}: AdSlotProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const shouldRender = Boolean(clientId && slotId);

  useEffect(() => {
    if (!shouldRender) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors during React strict mode re-renders
    }
  }, [shouldRender, slotId]);

  // Never render fake/empty ad placeholder boxes when AdSense is not configured.
  // Empty ad placeholder labels risk Google AdSense "Site under construction" or "Low value content" rejection.
  if (!shouldRender) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-6 overflow-hidden text-center no-print ${
        format === 'horizontal' ? 'min-h-[90px]' : 'min-h-[250px]'
      } ${className}`}
    >
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format={format === 'rectangle' ? 'rectangle' : 'auto'}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
