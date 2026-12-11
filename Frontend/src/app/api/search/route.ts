import { NextResponse } from 'next/server';
import { siteSearch } from '@/lib/site-search';

/** Live suggestions for the header search box (served from this site, the API address stays private). */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q') || '';
  const result = await siteSearch(q, 8);
  return NextResponse.json(result, { headers: { 'Cache-Control': 'public, max-age=60', 'X-Robots-Tag': 'noindex' } });
}
