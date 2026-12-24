import PageViewTracker from '@/components/PageViewTracker';
import ConsentBanner, { AdsConsentFlag, ConsentGate } from '@/components/ConsentBanner';
import JobAlertsPopup from '@/components/JobAlertsPopup';
import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import Script from 'next/script';
import React from 'react';
import './globals.css';
import './portal-ui.css';
import { fetchPublicJobs, fetchPublicMarketing, fetchPublicSettings, fetchPublicTaxonomies } from '@/lib/api-client';
import { AnalyticsScripts, AnnouncementBar, SocialLinks } from '@/components/Marketing';
import ClickTracker from '@/components/ClickTracker';
import { InstallCard } from '@/components/app/InstallApp';
import { INSTALL_SCRIPT } from '@/lib/install-app';
import NavProgress from '@/components/NavProgress';
import BottomNav from '@/components/app/BottomNav';
import SavedPanel from '@/components/app/SavedPanel';
import { toCardJob } from '@/lib/card-job';
import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';

export const dynamic = 'force-dynamic';

const portalFont = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-portal'
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const { branding, seo } = settings;
  const favicon = branding.faviconUrl || '/favicon.ico';
  const ogImg = branding.ogImageUrl || '/opengraph-image';

  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(seo.siteUrl || 'https://govtcareeralerts.com');
  } catch {
    metadataBase = new URL('https://govtcareeralerts.com');
  }

  return {
    metadataBase,
    title: {
      template: seo.titleTemplate || `%s | ${branding.brandName}`,
      default: seo.defaultTitle || `${branding.brandName} – Verified Govt Jobs & Career Guides`
    },
    description: seo.defaultDescription,
    keywords: seo.defaultKeywords,
    authors: [{ name: branding.editorialTeamName }],
    creator: branding.brandName,
    publisher: branding.brandName,
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon
    },
    ...(seo.googleSiteVerification
      ? { verification: { google: seo.googleSiteVerification } }
      : {}),
    openGraph: {
      siteName: branding.brandName,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: `${branding.brandName} – ${branding.tagline}`
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      images: [ogImg]
    },
    robots: {
      index: seo.robotsAllowAll !== false,
      follow: seo.robotsAllowAll !== false,
      googleBot: {
        index: seo.robotsAllowAll !== false,
        follow: seo.robotsAllowAll !== false,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1
      }
    }
  };
}

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const [settings, latest, marketing, allTaxonomies] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicJobs({ limit: 7 }),
    fetchPublicMarketing(),
    fetchPublicTaxonomies()
  ]);

  // Only what menus and the footer read: the list of every post name alone was 100 KB on every page
  const latestJobs = latest.map(toCardJob);
  const taxonomies = allTaxonomies && {
    totalJobs: allTaxonomies.totalJobs,
    departments: allTaxonomies.departments,
    qualifications: allTaxonomies.qualifications,
    states: allTaxonomies.states,
    programs: allTaxonomies.programs
  };
  const { theme, seo } = settings;
  const adsenseClientId =
    (marketing.ads.enabled && marketing.ads.clientId) || seo.adsenseClientId || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  const themeCssVars = {
    '--primary-navy': theme.primaryNavy,
    '--primary-blue': theme.primaryBlue,
    '--accent-saffron': theme.accentSaffron,
    '--accent-green': theme.accentGreen,
    '--bg-page': theme.pageBg,
    '--bg-surface': theme.surfaceBg,
    '--header-bg': theme.headerBg,
    '--footer-bg': theme.footerBg,
    '--text-primary': theme.textPrimary,
    '--ticker-start': theme.tickerBgStart,
    '--ticker-end': theme.tickerBgEnd
  } as React.CSSProperties;

  return (
    <html
      lang="en-IN"
      className={`${portalFont.variable} antialiased scroll-smooth`}
      style={themeCssVars}
    >
      <body
        className="min-h-screen font-sans overflow-x-hidden"
        style={{
          backgroundColor: theme.pageBg,
          color: theme.textPrimary
        }}
      >
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
        <AdsConsentFlag />
        {adsenseClientId && (
          <Script
            id="google-adsense-init"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
          />
        )}
        <ConsentGate kind="analytics">
          <AnalyticsScripts analytics={marketing.analytics} />
        </ConsentGate>
        <NavProgress />
        <ClickTracker />
        <PageViewTracker />
        <SiteSettingsProvider settings={settings} latestJobs={latestJobs} marketing={marketing} taxonomies={taxonomies}>
          <AnnouncementBar announcement={marketing.announcement} />
          {children}
          <SocialLinks social={marketing.social} title="Follow for job alerts:" />
          <BottomNav />
          <SavedPanel />
          <JobAlertsPopup />
          <InstallCard />
          <ConsentBanner />
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
