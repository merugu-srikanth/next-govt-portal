import { MetadataRoute } from 'next';
import { fetchPublicSettings } from '@/lib/api-client';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await fetchPublicSettings();
  const siteUrl = (settings.seo.siteUrl || 'https://govtcareeralerts.com').replace(/\/+$/, '');
  // Never name private areas in the public robots.txt.
  const disallow = (settings.seo.robotsDisallowPaths?.length
    ? settings.seo.robotsDisallowPaths
    : ['/api/', '/search', '/login']
  )
    // Never block /_next/: Google needs the CSS and JavaScript to render pages.
    .filter((p) => !/^\/admin/i.test(p) && !/^\/_next/i.test(p));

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
