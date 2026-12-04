import { fetchPublicSettings } from '@/lib/api-client';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await fetchPublicSettings();
  const content =
    settings.seo.adsTxtContent ||
    '# ads.txt managed via Admin Panel -> Branding, Colors & SEO';

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
