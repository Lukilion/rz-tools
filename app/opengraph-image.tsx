import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'Reliablz Tools — Free Unlimited Browser Image, PDF & Utility Suite';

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
          background: '#0E0F12',
          color: '#FFFFFF',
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
              background:
                'linear-gradient(135deg, #E46CE7 0%, #9D25A3 50%, #590B67 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 800,
              color: '#FFFFFF',
            }}
          >
            R
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '24px', fontWeight: 700 }}>
              Reliablz Tools
            </span>
            <span style={{ fontSize: '15px', color: '#95979D' }}>
              Bringing Visions to Life · tools.reliablzz.com
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '940px',
          }}
        >
          <div
            style={{
              fontSize: '56px',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
            }}
          >
            Private In-Browser Image, PDF &amp; Freelance Tools.
          </div>
          <div style={{ fontSize: '24px', color: '#95979D', lineHeight: 1.45 }}>
            21 unrestricted client-side tools · Zero uploads · 15-minute local download cache
          </div>
          <div
            style={{
              width: '280px',
              height: '8px',
              borderRadius: '9999px',
              background: '#404145',
              display: 'flex',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                background:
                  'linear-gradient(135deg, #E46CE7 0%, #9D25A3 50%, #590B67 100%)',
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #2A2C30',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#95979D',
          }}
        >
          <span>Image Converters · PDF Suite · Image Studio · Utilities</span>
          <span style={{ color: '#FFFFFF', fontWeight: 600 }}>Reliablz</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
