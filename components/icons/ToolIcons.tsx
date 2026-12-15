'use client';

import React, { useId } from 'react';
import type { ToolCategory, ToolKind } from '@/data/toolsCatalog';

interface ToolEmblemIconProps {
  kind: ToolKind;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-8 w-8 rounded-lg', svg: 'h-[18px] w-[18px]' },
  md: { box: 'h-11 w-11 rounded-xl', svg: 'h-6 w-6' },
  lg: { box: 'h-14 w-14 rounded-2xl', svg: 'h-7 w-7' },
};

/**
 * Ultra-thin architectural line-art SVG icon system with grounded neutral tile backgrounds.
 * Every tool has its own distinct hairline stroke emblem (strokeWidth=1.15) rendered in
 * the official Reliablz Brand Purple Gradient (#E46CE7 -> #9D25A3 -> #590B67 at 135deg)
 * with a collision-free useId() gradient ID.
 */
export function ToolEmblemIcon({
  kind,
  size = 'md',
  className = '',
}: ToolEmblemIconProps) {
  const rawId = useId();
  const gradId = `rz-thin-${rawId.replace(/:/g, '')}`;
  const bgId = `rz-bg-${rawId.replace(/:/g, '')}`;
  const stroke = `url(#${gradId})`;
  const dims = SIZE_MAP[size];

  const renderLines = () => {
    switch (kind) {
      /* ---------------- PDF TOOLS (11) ---------------- */
      case 'pdf-page-organizer':
        return (
          <>
            <rect x="3" y="4" width="7" height="9" rx="1.5" />
            <rect x="14" y="4" width="7" height="9" rx="1.5" />
            <rect x="8.5" y="13" width="7" height="8" rx="1.5" />
            <path d="M10 8.5h4m-1.5-1.5L14 8.5 12.5 10" />
          </>
        );

      case 'pdf-protect-unlock':
        return (
          <>
            <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
            <rect x="9.5" y="11" width="5" height="4.5" rx="1" />
            <path d="M10.5 11V9.5a1.5 1.5 0 013 0V11" />
          </>
        );

      case 'pdf-watermark-numbers':
        return (
          <>
            <path d="M6 3h8l4 4v14H6V3z" />
            <path d="M14 3v4h4" />
            <path d="M9 14.5l6-6" />
            <circle cx="10.2" cy="10.2" r="1" />
            <circle cx="13.8" cy="13.8" r="1" />
            <path d="M9 18h6" />
          </>
        );

      case 'pdf-sign-annotate':
        return (
          <>
            <path d="M16.5 4.5l3 3L10 17l-4 1 1-4 9.5-9.5z" />
            <path d="M4 20.5c2.2-1.8 4.4-1.8 6.4 0s4.2 1.8 6.6 0l3-1.5" />
          </>
        );

      case 'pdf-to-text':
        return (
          <>
            <path d="M5 3h7l3 3v15H5V3z" />
            <path d="M12 3v3h3" />
            <path d="M8 10h4M8 13.5h4M8 17h3" />
            <path d="M17 9h4M17 12.5h4M17 16h3" />
          </>
        );

      case 'pdf-office-converter':
        return (
          <>
            <rect x="3" y="4" width="7.5" height="16" rx="1.5" />
            <rect x="13.5" y="4" width="7.5" height="16" rx="1.5" />
            <path d="M5.2 8.5h3M5.2 12h3M5.2 15.5h2" />
            <path d="M15.8 8.5h3M15.8 12h3M15.8 15.5h3" />
            <path d="M10.5 10.5h3m-1-1l1 1-1 1" />
          </>
        );

      case 'image-to-pdf':
        return (
          <>
            <path d="M6 3h8l4 4v14H6V3z" />
            <path d="M14 3v4h4" />
            <rect x="8.5" y="10.5" width="7" height="6" rx="1" />
            <path d="M9 15.5l2-2.2 1.6 1.5 1.2-1.2 1.7 1.9" />
          </>
        );

      case 'pdf-to-image':
        return (
          <>
            <path d="M5 4h7l3 3v5" />
            <path d="M5 4v14h5" />
            <rect x="10" y="11" width="10" height="9" rx="1.5" />
            <circle cx="13" cy="14" r="1" />
            <path d="M10.5 18.5l2.8-2.8 2 1.8 1.7-1.7 2.5 2.7" />
          </>
        );

      case 'merge-pdf':
        return (
          <>
            <path d="M4 5h5v6H4V5zM15 5h5v6h-5V5z" />
            <path d="M6.5 11v2.5c0 1.4 1.1 2.5 2.5 2.5h6c1.4 0 2.5-1.1 2.5-2.5V11" />
            <path d="M12 16v5m-2-2l2 2 2-2" />
          </>
        );

      case 'split-pdf':
        return (
          <>
            <path d="M5 4h8l-4 7H5V4z" />
            <path d="M19 13v7h-8l4-7h4z" />
            <path d="M19.5 4.5l-15 15" />
          </>
        );

      case 'compress-pdf':
        return (
          <>
            <rect x="7.5" y="7" width="9" height="10" rx="1.5" />
            <path d="M3 4l3 3m0-3v3H3" />
            <path d="M21 4l-3 3m0-3v3h3" />
            <path d="M3 20l3-3m0 3v-3H3" />
            <path d="M21 20l-3-3m0 3v-3h3" />
          </>
        );

      /* ---------------- IMAGE TOOLS (14) ---------------- */
      case 'heic-avif-converter':
        return (
          <>
            <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 8.5l3 5.2M15 10.2l-3 5.2M9 10.2h6" />
          </>
        );

      case 'jpg-to-png':
        return (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.4" />
            <path d="M4 17l4.5-4.5 3.5 3.2 3-3 5 4.8" />
            <path d="M15.5 7.5h2.5v2.5" />
          </>
        );

      case 'png-to-jpg':
        return (
          <>
            <rect x="4.5" y="4.5" width="15" height="15" rx="2" />
            <path d="M5 16l4-4.5 3 3 2.5-2.5 4.5 4" />
            <path d="M2 10v4M22 10v4" />
          </>
        );

      case 'webp-converter':
        return (
          <>
            <polygon points="8,3.5 16,3.5 20.5,8 20.5,16 16,20.5 8,20.5 3.5,16 3.5,8" />
            <path d="M13 7l-4.5 6h4l-1.5 4.5 5-6.5h-4l1-4z" />
          </>
        );

      case 'gif-converter':
        return (
          <>
            <rect x="3.5" y="5" width="17" height="14" rx="2" />
            <path d="M7.5 5v14M16.5 5v14" />
            <polygon points="10.5,9.5 14.8,12 10.5,14.5" />
          </>
        );

      case 'svg-converter':
        return (
          <>
            <path d="M12 3.5l5.5 9.5-3 6.5h-5l-3-6.5L12 3.5z" />
            <circle cx="12" cy="11.5" r="1.4" />
            <path d="M12 3.5v6.6M4 7.5h3M17 7.5h3" />
          </>
        );

      case 'image-crop-rotate':
        return (
          <>
            <path d="M7 3v13a1 1 0 001 1h13" />
            <path d="M3 7h13a1 1 0 011 1v13" />
            <path d="M18.5 3.5a3.5 3.5 0 012 3.5" />
          </>
        );

      case 'background-remover':
        return (
          <>
            <path d="M4 5h3v3H4V5zm6 0h3v3h-3V5zM4 11h3v3H4v-3z" />
            <circle cx="15.5" cy="9.5" r="2.6" />
            <path d="M10.5 20c.8-3.2 2.7-4.8 5-4.8s4.2 1.6 5 4.8" />
          </>
        );

      case 'exif-viewer-remover':
        return (
          <>
            <path d="M4 8.5h3l1.5-2h7l1.5 2h3a1.5 1.5 0 011.5 1.5v8A1.5 1.5 0 0120 19.5H4A1.5 1.5 0 012.5 18v-8A1.5 1.5 0 014 8.5z" />
            <circle cx="12" cy="14" r="3.2" />
            <path d="M4.5 19.5l15-15" />
          </>
        );

      case 'image-watermark-redact-meme':
        return (
          <>
            <rect x="3.5" y="4" width="17" height="16" rx="2" />
            <path d="M6.5 8h11M6.5 16h11" />
            <rect x="7" y="10.5" width="4" height="3" />
            <rect x="13" y="10.5" width="4" height="3" />
          </>
        );

      case 'image-color-picker':
        return (
          <>
            <path d="M17.5 3.5l3 3-2.5 2.5-1.5-1.5-7 7-3.5 1 1-3.5 7-7-1.5-1.5 5-0z" />
            <path d="M6.5 17c1.4 1.6 2 2.6 2 3.5a2 2 0 11-4 0c0-.9.6-1.9 2-3.5z" />
          </>
        );

      case 'compress-image':
        return (
          <>
            <polygon points="12,7 16.5,12 12,17 7.5,12" />
            <path d="M3 12h3m-1.5-1.5L6 12l-1.5 1.5" />
            <path d="M21 12h-3m1.5-1.5L18 12l1.5 1.5" />
            <path d="M12 3v2.5M12 18.5V21" />
          </>
        );

      case 'resize-image':
        return (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
            <path d="M14.5 8h2.5v2.5M17 8l-4 4" />
            <path d="M9.5 16H7v-2.5M7 16l4-4" />
          </>
        );

      case 'favicon-generator':
        return (
          <>
            <rect x="3.5" y="3.5" width="10" height="10" rx="2" />
            <rect x="15.5" y="8.5" width="5" height="5" rx="1" />
            <rect x="9.5" y="15.5" width="5" height="5" rx="1" />
            <rect x="16.5" y="16.5" width="4" height="4" rx="1" />
          </>
        );

      /* ---------------- QR, OCR & CODE (5) ---------------- */
      case 'qr-code-generator':
        return (
          <>
            <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
            <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
            <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
            <path d="M14 14h2.5v2.5H14V14zm4 0h2.5v2.5H18V14zm-4 4h2.5v2.5H14V18zm4 0h2.5v2.5H18V18z" />
          </>
        );

      case 'qr-code-scanner':
        return (
          <>
            <path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" />
            <path d="M3 12h18" />
            <rect x="8.5" y="8" width="2.5" height="2" />
            <rect x="13" y="14" width="2.5" height="2" />
          </>
        );

      case 'barcode-generator':
        return (
          <>
            <path d="M4 5v14M7 5v11M10 5v11M12.5 5v11M15.5 5v11M18 5v11M20 5v14" />
            <path d="M7 19h10" />
          </>
        );

      case 'ocr-image-pdf':
        return (
          <>
            <path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" />
            <path d="M8.5 16.5L12 7.5l3.5 9M9.6 13.8h4.8" />
          </>
        );

      case 'dev-seo-utilities':
        return (
          <>
            <path d="M8.5 7.5L4 12l4.5 4.5" />
            <path d="M15.5 7.5L20 12l-4.5 4.5" />
            <path d="M13.5 5.5l-3 13" />
          </>
        );

      /* ---------------- CALCULATORS (6) ---------------- */
      case 'calculator':
        return (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <rect x="8" y="6" width="8" height="3" rx="0.6" />
            <path d="M8.5 12.5h1M12 12.5h1M15.5 12.5h1M8.5 15.5h1M12 15.5h1M15.5 15.5v2.5M8.5 18h1M12 18h1" />
          </>
        );

      case 'loan-emi-calculator':
        return (
          <>
            <path d="M12 3.5L3.5 8v2h17V8L12 3.5z" />
            <path d="M6 10v8M10 10v8M14 10v8M18 10v8" />
            <path d="M3.5 20h17" />
          </>
        );

      case 'tax-gst-calculator':
        return (
          <>
            <circle cx="8" cy="8" r="2.5" />
            <circle cx="16" cy="16" r="2.5" />
            <path d="M18.5 5.5l-13 13" />
          </>
        );

      case 'date-age-calculator':
        return (
          <>
            <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
            <path d="M8 3.5v3.5M16 3.5v3.5M3.5 10h17" />
            <path d="M8 14h2M14 14h2M8 17.2h2M14 17.2h2" />
          </>
        );

      case 'bmi-calculator':
        return (
          <>
            <path d="M4 16a8 8 0 0116 0" />
            <path d="M12 16l4.2-4.5" />
            <circle cx="12" cy="16" r="1.4" />
            <path d="M6 19.5h12" />
          </>
        );

      case 'pomodoro-timer':
        return (
          <>
            <circle cx="12" cy="13" r="7.5" />
            <path d="M9.5 3h5M12 3v2.5M17.5 6.5l1.8-1.8" />
            <path d="M12 13V9M12 13l3 2" />
          </>
        );

      /* ---------------- UTILITIES (7) ---------------- */
      case 'zip-unzip-archive':
        return (
          <>
            <rect x="4.5" y="3.5" width="15" height="17" rx="2" />
            <path d="M12 3.5v17M10.5 6.5h1.5M12 9h1.5M10.5 11.5h1.5" />
            <rect x="10" y="14" width="4" height="3.5" rx="0.8" />
          </>
        );

      case 'speech-text-studio':
        return (
          <>
            <rect x="9.5" y="4" width="5" height="9.5" rx="2.5" />
            <path d="M6.5 11.5a5.5 5.5 0 0011 0M12 17v3.5M9 20.5h6" />
            <path d="M3.5 9.5v4M20.5 9.5v4" />
          </>
        );

      case 'invoice-generator':
        return (
          <>
            <path d="M5.5 3.5h13v17l-2.2-1.6-2.1 1.6-2.2-1.6-2.2 1.6-2.1-1.6-2.2 1.6v-17z" />
            <path d="M8.5 8h7M8.5 11.5h5M8.5 15h7" />
          </>
        );

      case 'currency-converter':
        return (
          <>
            <path d="M19.5 10a7.5 7.5 0 00-13.6-3.2L4.5 8.5M4.5 4.5v4h4" />
            <path d="M4.5 14a7.5 7.5 0 0013.6 3.2l1.4-1.7m0 4v-4h-4" />
            <path d="M12 9v6M10.5 10.5h3M10.5 13.5h3" />
          </>
        );

      case 'unit-converter':
        return (
          <>
            <path d="M16.5 3.5l4 4L7.5 20.5l-4-4L16.5 3.5z" />
            <path d="M14 6l1.8 1.8M11.2 8.8l1.8 1.8M8.4 11.6l1.8 1.8M5.6 14.4l1.8 1.8" />
          </>
        );

      case 'pixels-to-cm':
        return (
          <>
            <rect x="3.5" y="4" width="4" height="4" rx="0.6" />
            <rect x="9.5" y="4" width="4" height="4" rx="0.6" />
            <rect x="3.5" y="10" width="4" height="4" rx="0.6" />
            <rect x="9.5" y="10" width="4" height="4" rx="0.6" />
            <rect x="16" y="4" width="4.5" height="16" rx="1" />
            <path d="M16 8h2M16 12h2M16 16h2M3.5 18h10" />
          </>
        );

      case 'color-contrast-converter':
        return (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 3.5v17" />
            <path d="M12 7.5a4.5 4.5 0 010 9" />
          </>
        );

      default:
        return <polygon points="12,3 21,12 12,21 3,12" />;
    }
  };

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center border border-[#E4E5E7] bg-[#F5F5F8] dark:border-white/15 dark:bg-[#2b313b]/80 overflow-hidden ${dims.box} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle layered architectural background sheen inside icon tile */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id={bgId} cx="20%" cy="15%" r="85%">
            <stop offset="0%" stopColor="#E46CE7" stopOpacity="0.14" />
            <stop offset="55%" stopColor="#9D25A3" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0E0F12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="24" height="24" fill={`url(#${bgId})`} />
      </svg>

      {/* Ultra-thin hairline purple-gradient vector icon */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        stroke={stroke}
        strokeWidth={1.15}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`relative z-10 ${dims.svg}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E46CE7" />
            <stop offset="50%" stopColor="#9D25A3" />
            <stop offset="100%" stopColor="#590B67" />
          </linearGradient>
        </defs>
        {renderLines()}
      </svg>
    </span>
  );
}

/**
 * Matching ultra-thin line icon for the 5 top-level categories in Sidebar & Navbar.
 */
export function CategoryThinIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: ToolCategory | 'All';
  className?: string;
}) {
  const renderPath = () => {
    switch (category) {
      case 'PDF Tools':
        return (
          <>
            <path d="M6 3h8l4 4v14H6V3z" />
            <path d="M14 3v4h4M9 12h6M9 15.5h4" />
          </>
        );
      case 'Image Tools':
        return (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.4" />
            <path d="M4 17l4.5-4.5 3.5 3.2 3-3 5 4.8" />
          </>
        );
      case 'QR, OCR & Code':
        return (
          <>
            <path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" />
            <path d="M9.5 9.5L7.5 12l2 2.5M14.5 9.5l2 2.5-2 2.5" />
          </>
        );
      case 'Calculators':
        return (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M8.5 7.5h7M8.5 12.5h1M12 12.5h1M15.5 12.5h1M8.5 16h1M12 16h1M15.5 16h1" />
          </>
        );
      case 'Utilities':
        return (
          <>
            <path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
            <circle cx="12" cy="12" r="3.5" />
          </>
        );
      default:
        return (
          <>
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {renderPath()}
    </svg>
  );
}
