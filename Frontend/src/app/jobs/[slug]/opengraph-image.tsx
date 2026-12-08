import { ImageResponse } from 'next/og';
import { fetchPublicJobBySlug, fetchPublicSettings } from '@/lib/api-client';

export const alt = 'Government job notification';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Share image for one job: title, organisation, posts and last date. */
export default async function JobOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [result, settings] = await Promise.all([fetchPublicJobBySlug(slug).catch(() => null), fetchPublicSettings()]);
  const { branding, theme } = settings;
  const job = result?.job;
  const title = (job?.title || 'Government Job Notification').slice(0, 110);
  const facts = [
    job?.totalVacancies ? `${job.totalVacancies.toLocaleString('en-IN')} Posts` : '',
    job?.lastDateToApply ? `Last Date: ${job.lastDateToApply}` : '',
    job?.state?.length ? job.state.slice(0, 2).join(', ') : ''
  ].filter(Boolean);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px',
          background: `linear-gradient(135deg, ${theme.primaryNavy || '#0b2545'} 0%, ${theme.primaryBlue || '#1d4ed8'} 60%, ${
            theme.footerBg || '#0f172a'
          } 100%)`,
          color: '#ffffff',
          fontFamily: 'sans-serif'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', fontSize: '26px', fontWeight: 800, color: '#fbbf24' }}>
            {branding.brandName.toUpperCase()}
          </div>
          <div
            style={{
              display: 'flex',
              background: '#f59e0b',
              color: '#0f172a',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: '22px',
              fontWeight: 800
            }}
          >
            {job?.isWalkIn ? 'Walk-in Interview' : 'Recruitment 2026'}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', fontSize: title.length > 70 ? '50px' : '60px', fontWeight: 900, lineHeight: 1.12 }}>
            {title}
          </div>
          {job?.organization && (
            <div style={{ display: 'flex', fontSize: '28px', color: '#dbeafe' }}>{job.organization.slice(0, 90)}</div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '26px', fontWeight: 700 }}>
          {facts.map((f) => (
            <div
              key={f}
              style={{
                display: 'flex',
                background: 'rgba(15, 23, 42, 0.55)',
                border: '1px solid rgba(147, 197, 253, 0.4)',
                padding: '12px 20px',
                borderRadius: '14px'
              }}
            >
              {f}
            </div>
          ))}
          <div style={{ display: 'flex', marginLeft: 'auto', alignItems: 'center', fontSize: '22px', color: '#bfdbfe' }}>
            govtcareeralerts.com
          </div>
        </div>
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' } }
  );
}
