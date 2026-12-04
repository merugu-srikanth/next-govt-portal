import { MetadataRoute } from 'next';
import { fetchPublicSettings } from '@/lib/api-client';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await fetchPublicSettings();
  const siteUrl = (settings.seo.siteUrl || 'https://bharatrojgar-portal.in').replace(/\/+$/, '');
  const disallow = settings.seo.robotsDisallowPaths?.length
    ? settings.seo.robotsDisallowPaths
    : ['/api/', '/_next/', '/search', '/login', '/admin'];

  return {
    rules: [
      {
        userAgent: '*',
        ...(settings.seo.robotsAllowAll !== false
          ? { allow: '/', disallow }
          : { disallow: '/' })
      }
    ],
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
