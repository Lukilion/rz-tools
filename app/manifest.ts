import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Reliablz Tools — 43 Free Browser Utilities',
    short_name: 'Reliablz Tools',
    description:
      '43 client-side PDF, AI image, OCR, QR/barcode, calculator, and freelance utilities with zero server uploads.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0E0F12',
    theme_color: '#0E0F12',
    lang: 'en',
    icons: [
      {
        src: '/brand/logo.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
