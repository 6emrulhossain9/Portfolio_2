import { ImageResponse } from 'next/og';
import { person } from '@/lib/content';

export const runtime = 'edge';
export const alt = `PLAINTEXT — ${person.displayName}`;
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
          padding: '72px',
          background:
            'radial-gradient(circle at 75% 40%, #0E1450 0%, #060823 72%)',
          color: '#F3F2FF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          <span style={{ color: '#FFB627' }}>{person.monogram}</span>
          <span style={{ color: '#B9BCE3', fontSize: 22 }}>{person.city}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 0.95,
            }}
          >
            {person.displayName}
          </div>
          <div
            style={{
              fontSize: 30,
              color: '#B9BCE3',
              maxWidth: '820px',
              lineHeight: 1.35,
            }}
          >
            {person.headline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            color: '#7EF2E0',
          }}
        >
          <span>PLAINTEXT</span>
          <span>6emrulhossain9.vercel.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
