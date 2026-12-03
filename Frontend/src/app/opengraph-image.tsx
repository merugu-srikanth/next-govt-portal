import { ImageResponse } from 'next/og';

export const alt = 'Sarkari Job Hub – Verified Indian Government Jobs & Exam Guides';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0b2545 0%, #1d4ed8 55%, #0f172a 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif'
        }}
      >
        {/* Top Accent Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              background: 'rgba(255,255,255,0.12)',
              padding: '10px 22px',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.22)',
              fontSize: '20px',
              fontWeight: 700
            }}
          >
            <span style={{ color: '#fbbf24' }}>SARKARI JOB HUB</span>
            <span style={{ color: '#93c5fd' }}>•</span>
            <span>All 28 States &amp; 8 UTs</span>
          </div>
          <div
            style={{
              background: '#10b981',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '999px',
              fontSize: '18px',
              fontWeight: 800
            }}
          >
            100% Official PDF Links
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.02em'
            }}
          >
            Latest Govt Jobs, Exam Dates &amp; Career Guides 2026
          </div>
          <div
            style={{
              fontSize: '26px',
              color: '#dbeafe',
              lineHeight: 1.4,
              maxWidth: '980px'
            }}
          >
            Clear eligibility breakdowns, state PSC notifications, syllabus roadmaps, and direct official application links for Indian aspirants.
          </div>
        </div>

        {/* Bottom Category Badges */}
        <div style={{ display: 'flex', gap: '16px', fontSize: '20px', fontWeight: 700 }}>
          {['UPSC & SSC', 'Railways (RRB)', 'Banking (IBPS/SBI)', 'State PSC & Police', '10th to Graduate'].map(
            (tag) => (
              <div
                key={tag}
                style={{
                  background: 'rgba(15, 23, 42, 0.55)',
                  border: '1px solid rgba(147, 197, 253, 0.35)',
                  padding: '10px 18px',
                  borderRadius: '14px',
                  color: '#f8fafc'
                }}
              >
                {tag}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
