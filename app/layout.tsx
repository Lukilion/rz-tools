import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { QuotaProvider } from '@/context/QuotaContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { QuotaModal } from '@/components/QuotaModal';
import { JsonLd } from '@/components/JsonLd';
import { BRAND_NAME, SITE_URL } from '@/lib/siteConfig';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const viewport: Viewport = {
  themeColor: '#353c47',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Reliablzz Tools — Private Browser Image, PDF & Freelance Tools',
    template: '%s',
  },
  description:
    'Convert JPG, PNG, WebP, GIF, SVG, and PDFs privately inside your browser—plus 8 always-free freelance utilities including Invoice, QR, and WCAG Contrast.',
  applicationName: BRAND_NAME,
  authors: [{ name: 'Reliablzz', url: 'https://reliablzz.com' }],
  creator: 'Reliablzz',
  publisher: 'Reliablzz',
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: '/reliablzz-logo.png',
    apple: '/reliablzz-logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: BRAND_NAME,
    title: 'Reliablzz Tools — Private Browser Image, PDF & Freelance Tools',
    description:
      'Convert images, edit PDFs, and run everyday freelance utilities 100% client-side in your browser with zero uploads.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Reliablzz Tools — Private Browser Image, PDF & Freelance Tools',
    description:
      '21 browser-native image, PDF, and freelance utilities by Reliablzz. Files never leave your device.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: BRAND_NAME,
  url: SITE_URL,
  description:
    'Browser-based image converters, PDF tools, and always-free freelance utilities by Reliablzz.',
  publisher: {
    '@type': 'Organization',
    name: 'Reliablzz',
    url: 'https://reliablzz.com',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/reliablzz-logo.png`,
    },
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${cormorant.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={websiteSchema} />
        <QuotaProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <QuotaModal />
        </QuotaProvider>

        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
              strategy="afterInteractive"
            />
            <Script id="rz-ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaMeasurementId.replace(/[^A-Za-z0-9_-]/g, '')}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
