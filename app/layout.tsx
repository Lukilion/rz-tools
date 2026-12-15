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
  BRAND_FAVICON_SRC,
  BRAND_NAME,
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
    default: 'Reliablz Tools — Free Unlimited Browser Image, PDF & Utility Suite',
    template: '%s',
  },
  description:
    'Convert JPG, PNG, WebP, GIF, SVG, and PDFs privately inside your browser with zero usage limits—plus world currency rates, invoice generator, calculator, and SEO utilities.',
  applicationName: BRAND_NAME,
  authors: [{ name: PARENT_BRAND, url: 'https://reliablzz.com' }],
  creator: PARENT_BRAND,
  publisher: PARENT_BRAND,
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: BRAND_FAVICON_SRC,
    apple: '/brand/logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: BRAND_NAME,
    title: 'Reliablz Tools — Free Unlimited Browser PDF, Image, OCR & Utility Suite',
    description:
      '43 client-side PDF, AI image, OCR, QR/barcode, calculator, and freelance utilities by Reliablz. Zero uploads, zero limits, and 15-minute local download caching.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Reliablz Tools — Free Unlimited Browser PDF, Image, OCR & Utility Suite',
    description:
      '43 browser-native PDF, AI image, OCR, and utility tools by Reliablz. Files never leave your device.',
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
    'Browser-based image converters, PDF tools, and unlimited freelance utilities by Reliablz.',
  publisher: {
    '@type': 'Organization',
    name: PARENT_BRAND,
    url: 'https://reliablzz.com',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/brand/logo.png`,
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
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={websiteSchema} />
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
