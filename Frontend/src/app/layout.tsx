import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { SITE_CONFIG } from '@/lib/site-config';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    template: `%s | ${SITE_CONFIG.brandName}`,
    default: `${SITE_CONFIG.brandName} – Verified Govt Jobs, Exam Dates & Career Guides 2026`
  },
  description:
    'Discover verified Central and State Government job notifications across SSC, UPSC, Railways, Banking, Police, and State PSCs with clear eligibility, salary, syllabus, and official apply links.',
  keywords: [
    'sarkari jobs 2026',
    'latest government jobs india',
    'central govt recruitment',
    'state psc notifications',
    '10th pass govt jobs',
    'graduate sarkari naukri',
    'railway rrb jobs',
    'ssc cgl chsl notification',
    'bank po clerk recruitment',
    'walk in govt jobs'
  ],
  authors: [{ name: SITE_CONFIG.editorialTeamName }],
  creator: SITE_CONFIG.brandName,
  publisher: SITE_CONFIG.brandName,
  openGraph: {
    siteName: SITE_CONFIG.brandName,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.brandName} – Government Jobs & Career Guide`
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    images: [SITE_CONFIG.defaultOgImage]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN" className={`${inter.variable} antialiased scroll-smooth`}>
      <body className="min-h-screen font-sans bg-[#f4f7fb] text-slate-900 overflow-x-hidden">
        {adsenseClientId && (
          <Script
            id="google-adsense-init"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
          />
        )}
        {children}
      </body>
    </html>
  );
}
