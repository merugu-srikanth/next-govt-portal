import { NextResponse } from 'next/server';
import { fetchPublicJobs } from '@/lib/api-client';
import { toCardJob } from '@/lib/card-job';

export const dynamic = 'force-dynamic';

/** Every published job as a small card record, downloaded only when a visitor filters or opens more jobs. */
export async function GET() {
  const headers = { 'X-Robots-Tag': 'noindex' };
  try {
    const jobs = await fetchPublicJobs({ required: true });
    return NextResponse.json(jobs.map(toCardJob), { headers: { ...headers, 'Cache-Control': 'public, max-age=60' } });
  } catch {
    return NextResponse.json({ error: 'Job list is temporarily unavailable' }, { status: 503, headers });
  }
}
