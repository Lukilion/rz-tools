export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') ||
  'https://tools.reliablzz.com';

export const OG_IMAGE_URL = `${SITE_URL}/images/og-preview.jpg`;
export const AGENCY_URL = 'https://reliablzz.com';
export const FOUNDER_URL = 'https://hasan.reliablzz.com';
export const MARKETPLACE_URL = 'https://marketplace.reliablzz.com';
export const MARKETPLACE_CTA_SHORT = 'Need an Expert?';
export const MARKETPLACE_CTA_LONG = 'Got a Complicated Task?';
export const BRAND_HUB_URL = 'https://brand.reliablzz.com';
export const BRAND_NAME = 'Reliablz Tools';
export const PARENT_BRAND = 'Reliablz';
export const BRAND_TAGLINE = 'Bringing Visions to Life';
export const BRAND_LOGO_SRC = '/brand/logo.png';
export const BRAND_FAVICON_SRC = '/brand/favicon.png';
export const CONTACT_EMAIL = 'contact@reliablzz.com';

export function buildCanonical(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

export function buildPageSocialMetadata(
  title: string,
  description: string,
  pathname: string
) {
  const canonical = buildCanonical(pathname);
  return {
    alternates: { canonical },
    openGraph: {
      type: 'website' as const,
      locale: 'en_US',
      url: canonical,
      siteName: BRAND_NAME,
      title,
      description,
      images: [
        {
          url: OG_IMAGE_URL,
          secureUrl: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${title} — Reliablz Tools`,
          type: 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [
        {
          url: OG_IMAGE_URL,
          alt: `${title} — Reliablz Tools`,
        },
      ],
    },
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, i);
  return `${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[i]}`;
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function stripExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot > 0 ? filename.slice(0, lastDot) : filename;
}
