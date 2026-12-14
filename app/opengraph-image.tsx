import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'Reliablzz Tools — Private Browser Image, PDF & Freelance Suite';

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
          background: 'linear-gradient(155deg, #48505d 0%, #353c47 52%, #2b313b 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '9999px',
              border: '2px solid rgba(255,255,255,0.4)',
              background: 'rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 700,
              fontFamily: 'serif',
            }}
          >
            R
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '24px', fontWeight: 700 }}>Reliablzz Tools</span>
            <span style={{ fontSize: '15px', color: '#9da7b3' }}>tools.reliablzz.com</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
            }}
          >
            Private In-Browser Image, PDF &amp; Freelance Tools.
          </div>
          <div style={{ fontSize: '24px', color: '#e1e4e6', lineHeight: 1.45 }}>
            21 client-side instruments · Zero server uploads · 8 always-free utilities
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#9da7b3',
          }}
        >
          <span>Image Converters · PDF Suite · Image Studio · Free Utilities</span>
          <span style={{ color: '#ffffff' }}>By Reliablzz</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
