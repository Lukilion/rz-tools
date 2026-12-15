import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { FirebaseProvider } from '@/context/FirebaseContext';
import { QuotaProvider } from '@/context/QuotaContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/JsonLd';
import {
  AGENCY_URL,
  BRAND_FAVICON_SRC,
  BRAND_HUB_URL,
  BRAND_NAME,
  FOUNDER_URL,
  MARKETPLACE_URL,
  OG_IMAGE_URL,
  PARENT_BRAND,
  SITE_URL,
} from '@/lib/siteConfig';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F7F7' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0F12' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Reliablz Tools — 43 Free Private Browser PDF, Image, OCR & Utility Tools',
    template: '%s',
  },
  description:
    'Use 43 free, unlimited browser-native PDF, AI image, OCR, QR/barcode, currency, calculator, invoice & SEO utilities by Reliablz. Zero server uploads and 15-minute local download caching.',
  keywords: [
    'Reliablz Tools',
    'free online PDF tools',
    'private browser image converter',
    'merge PDF locally',
    'AI background remover free',
    'browser OCR image to text',
    'HEIC AVIF WebP converter',
    'QR code generator free',
    'free invoice generator',
    'zero upload file tools',
    'tools.reliablzz.com',
  ],
  applicationName: BRAND_NAME,
  authors: [{ name: PARENT_BRAND, url: `${AGENCY_URL}/` }],
  creator: PARENT_BRAND,
  publisher: PARENT_BRAND,
  category: 'Web Utilities & Productivity Software',
  alternates: {
    canonical: `${SITE_URL}/`,
    languages: {
      en: `${SITE_URL}/`,
      'x-default': `${SITE_URL}/`,
    },
  },
  icons: {
    icon: BRAND_FAVICON_SRC,
    apple: '/brand/logo.png',
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${SITE_URL}/`,
    siteName: BRAND_NAME,
    title: 'Reliablz Tools — 43 Free Unlimited Browser PDF, Image & OCR Tools',
    description:
      '43 client-side PDF, AI image, OCR, QR/barcode, calculator, and freelance utilities by Reliablz. Zero uploads, zero limits, and 15-minute local download caching.',
    images: [
      {
        url: OG_IMAGE_URL,
        secureUrl: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Reliablz Tools — 43 Free Browser-Native PDF, Image, OCR & Utility Tools Preview',
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Reliablz Tools — 43 Free Unlimited Browser PDF, Image & OCR Tools',
    description:
      '43 browser-native PDF, AI image, OCR, and utility tools by Reliablz. Files never leave your device.',
    images: [
      {
        url: OG_IMAGE_URL,
        alt: 'Reliablz Tools Preview',
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  other: {
    'geo.region': 'PK-PB',
    'geo.placename': 'Lahore, Pakistan',
    'geo.position': '31.5204;74.3587',
    ICBM: '31.5204, 74.3587',
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
};

const websiteGraphSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: BRAND_NAME,
      url: `${SITE_URL}/`,
      description:
        '43 browser-native image converters, PDF instruments, AI OCR, QR/barcode, and unlimited freelance utilities by Reliablz.',
      inLanguage: 'en',
      publisher: { '@id': `${AGENCY_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${AGENCY_URL}/#organization`,
      name: PARENT_BRAND,
      url: `${AGENCY_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/brand/logo.png`,
      },
      email: 'mailto:contact@reliablzz.com',
      founder: {
        '@type': 'Person',
        name: 'Hasan Tareen',
        alternateName: 'Hasan T.',
        url: `${FOUNDER_URL}/`,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Lahore',
        addressRegion: 'Punjab',
        addressCountry: 'PK',
      },
      sameAs: [
        `${AGENCY_URL}/`,
        `${MARKETPLACE_URL}/`,
        `${SITE_URL}/`,
        `${BRAND_HUB_URL}/`,
        `${FOUNDER_URL}/`,
        'https://github.com/Lukilion',
      ],
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'Reliablz Tools — 43-Tool Private Browser Utility Suite',
      url: `${SITE_URL}/`,
      image: OG_IMAGE_URL,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (Web Browser)',
      browserRequirements: 'Modern HTML5 Browser with WebAssembly support',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: { '@id': `${AGENCY_URL}/#organization` },
    },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('rz_theme_v1');var t=s==='light'||s==='dark'?s:'dark';var r=document.documentElement;if(t==='dark'){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}r.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://brand.reliablzz.com/v1/brand.css"
        />
        <meta property="og:image:secure_url" content={OG_IMAGE_URL} />
        <meta itemProp="image" content={OG_IMAGE_URL} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={websiteGraphSchema} />
        <ThemeProvider>
          <FirebaseProvider>
            <QuotaProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </QuotaProvider>
          </FirebaseProvider>
        </ThemeProvider>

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
