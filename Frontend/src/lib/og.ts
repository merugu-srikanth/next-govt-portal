/** Default social share image (WhatsApp, Facebook, X) for pages without their own. */
export function ogImages(settings: { branding: { brandName: string; ogImageUrl?: string } }) {
  const url = settings.branding.ogImageUrl || '/brand/og-image.png';
  return [{ url, width: 1200, height: 630, alt: settings.branding.brandName }];
}
