import { fitTitle } from '@/lib/seo-title';
import { Metadata } from 'next';
import { ogImages } from '@/lib/og';
import {
  buildAbsoluteUrl,
  fetchPublicPageBySlug,
  fetchPublicSettings
} from './api-client';
import { CmsPageContent } from '@/types/cms';

export async function buildCmsPageMetadata(
  slug: string,
  fallbackTitle: string,
  fallbackDescription: string
): Promise<Metadata> {
  const [settings, page] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicPageBySlug(slug)
  ]);

  const brand = settings.branding.brandName;
  const cmsTitle = page?.seo?.metaTitle;
  const fitted = fitTitle(
    cmsTitle && `${cmsTitle} | ${brand}`.length <= 60 ? cmsTitle : cmsTitle || fallbackTitle,
    brand
  );
  const description = page?.seo?.metaDescription || fallbackDescription;
  const canonical = buildAbsoluteUrl(
    settings.seo.siteUrl,
    page?.seo?.canonicalUrl || `/${slug}`
  );

  return {
    title: fitted.title,
    description,
    keywords: page?.seo?.keywords,
    alternates: { canonical },
    ...(page?.seo?.noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: page?.seo?.ogTitle || fitted.full,
      description: page?.seo?.ogDescription || description,
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website',
      images: page?.seo?.ogImage ? [{ url: page.seo.ogImage }] : ogImages(settings)
    }
  };
}

export function buildFallbackCmsPage(
  slug: string,
  title: string,
  eyebrow: string,
  mainHeading: string,
  subtitle: string
): CmsPageContent {
  return {
    id: `fallback-${slug}`,
    slug,
    title,
    pageType: 'policy',
    eyebrow,
    mainHeading,
    subtitle,
    sections: [],
    faqs: [],
    seo: {
      metaTitle: title,
      metaDescription: subtitle,
      canonicalUrl: `/${slug}`
    },
    isActive: true
  };
}
