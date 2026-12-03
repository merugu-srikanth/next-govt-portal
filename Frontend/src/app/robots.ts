import { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/', '/search', '/login', '/admin']
      }
    ],
    sitemap: `${SITE_CONFIG.siteUrl}/sitemap.xml`
  };
}
