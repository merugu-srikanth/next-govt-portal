import type { MetadataRoute } from 'next';
import { fetchPublicSettings } from '@/lib/api-client';

/** Lets visitors install the site as an app on a phone or computer (see lib/install-app.ts). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { branding } = await fetchPublicSettings();
  return {
    id: '/',
    name: branding.brandName,
    short_name: branding.brandName.length > 12 ? 'Govt Jobs' : branding.brandName,
    description: branding.tagline,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'en-IN',
    background_color: '#f4f7fb',
    theme_color: '#0b2545',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'All govt jobs', url: '/govt-jobs' },
      { name: 'Jobs by state', url: '/jobs-by-state' },
      { name: 'Results', url: '/results' }
    ]
  };
}
