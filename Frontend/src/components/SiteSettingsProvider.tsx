'use client';

import React, { createContext, useContext } from 'react';
import { SiteSettingsData } from '@/types/cms';
import { JobNotification } from '@/types/job';
import { DEFAULT_PUBLIC_SETTINGS } from '@/lib/api-client';
import { DEFAULT_MARKETING, MarketingSettings } from '@/types/marketing';
import type { PublicTaxonomies } from '@/lib/footer-categories';

interface SiteSettingsContextValue {
  settings: SiteSettingsData;
  latestJobs: JobNotification[];
  marketing: MarketingSettings;
  /** Published-job counts; null when they could not be loaded (menus then show every link). */
  taxonomies: PublicTaxonomies | null;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_PUBLIC_SETTINGS,
  latestJobs: [],
  marketing: DEFAULT_MARKETING,
  taxonomies: null
});

export function SiteSettingsProvider({
  settings,
  latestJobs,
  marketing,
  taxonomies = null,
  children
}: {
  settings: SiteSettingsData;
  latestJobs: JobNotification[];
  marketing: MarketingSettings;
  taxonomies?: PublicTaxonomies | null;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={{ settings, latestJobs, marketing, taxonomies }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
