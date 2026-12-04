'use client';

import React, { createContext, useContext } from 'react';
import { SiteSettingsData } from '@/types/cms';
import { JobNotification } from '@/types/job';
import { DEFAULT_PUBLIC_SETTINGS } from '@/lib/api-client';
import { DEFAULT_MARKETING, MarketingSettings } from '@/types/marketing';

interface SiteSettingsContextValue {
  settings: SiteSettingsData;
  latestJobs: JobNotification[];
  marketing: MarketingSettings;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_PUBLIC_SETTINGS,
  latestJobs: [],
  marketing: DEFAULT_MARKETING
});

export function SiteSettingsProvider({
  settings,
  latestJobs,
  marketing,
  children
}: {
  settings: SiteSettingsData;
  latestJobs: JobNotification[];
  marketing: MarketingSettings;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={{ settings, latestJobs, marketing }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
