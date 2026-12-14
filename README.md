# Reliablzz Tools (`tools.reliablzz.com`)

A production-ready, mobile-first suite of **21 browser-native image, PDF, and freelance utility tools** built with **Next.js (App Router) + TypeScript + Tailwind CSS**, designed for **Reliablzz** (`https://reliablzz.com`).

Every file conversion and utility runs **100% client-side in the browser**—no files are ever uploaded to a server. Only the optional `POST /api/checkout` Stripe Checkout route runs on the server (falling back cleanly to local Pro demo mode when `STRIPE_SECRET_KEY` is unset).

## Included Tools (21 Total)

### Image Converters (Freemium)
- `jpg-to-png` — Canvas-based lossless JPG → PNG converter
- `png-to-jpg` — PNG → JPG with custom transparency matte & quality control
- `webp-converter` — PNG / JPG / WebP bidirectional converter
- `gif-converter` — PNG / JPG / WebP ↔ GIF via dynamic `gifenc` (plus animated GIF batch in Pro)
- `svg-converter` — SVG → PNG / JPG / WebP at 1×–4× retina scale

### PDF Suite (Freemium)
- `image-to-pdf` — JPG / PNG / WebP → A4, Letter, or Fit-to-Image PDF (`pdf-lib`)
- `pdf-to-image` — PDF → PNG / JPG using `pdfjs-dist` with self-hosted `/pdf.worker.min.mjs`
- `merge-pdf` — Reorder and combine PDFs (`pdf-lib`)
- `split-pdf` — Extract page ranges (`1-3, 5`) or burst every page to ZIP (`pdf-lib` + `jszip`)
- `compress-pdf` — Structural object-stream optimization + optional Balanced Scan compression

### Image Studio (Freemium)
- `compress-image` — Quality tuning, optional max-width cap, live savings readout
- `resize-image` — Exact pixels, aspect-ratio lock, % scaling, and social presets
- `favicon-generator` — 16 / 32 / 180 / 192 / 512px PNGs + `site.webmanifest` + HTML tags + ZIP

### Free Utilities (Always Free — Unlimited)
- `invoice-generator` — Business/client details, logo upload, line items, tax, discount, multi-currency, dedicated `@media print` PDF sheet
- `currency-converter` — Live exchange-rate API with automatic offline fallback rates
- `unit-converter` — Length, weight, temperature, speed, area, and storage
- `pixels-to-cm` — PX ↔ CM / MM / IN / PT / REM across 72 / 96 / 150 / 300 DPI
- `calculator` — Standard, Scientific (safe expression parser), and Percentage / Freelance Margin modes
- `qr-code-generator` — Custom foreground/background colors, error correction, SVG + PNG export (`qrcode`)
- `color-contrast-converter` — HEX / RGB / HSL / CMYK converter, WCAG 2.1 AA/AAA contrast checker, CSS gradient builder
- `dev-seo-utilities` — Word Counter, JSON Formatter/Validator, Web Crypto Password Generator, Google SERP Preview

## Quota System

- **Storage key:** `localStorage` (`rz_tools_quota_v1`), resetting daily (`YYYY-MM-DD`).
- **Free plan:** 3 sessions/day on freemium tools (counted only on successful conversion), 1 file/session (2 PDFs for Merge PDF), 5 MB max file size.
- **Pro plan:** Unlimited daily sessions, up to 20 files/batch with ZIP download, up to 100 MB/file.
- **Always-free tools:** Never consume quota.

## Local Development Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Self-Hosted PDF.js Worker
`public/pdf.worker.min.mjs` is copied directly from `node_modules/pdfjs-dist/build/pdf.worker.min.mjs`. Whenever you upgrade `pdfjs-dist`, refresh it with:

```bash
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/pdf.worker.min.mjs
```

## Environment Variables (`.env.example`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Recommended | Canonical base URL (`https://tools.reliablzz.com`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console verification `<meta>` tag (`hassantareen001@gmail.com`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 measurement ID (`G-XXXXXXXXXX`) |
| `STRIPE_SECRET_KEY` | Optional (server-only) | Stripe secret key for live `POST /api/checkout` sessions |
| `STRIPE_PRICE_ID` | Optional (server-only) | Stripe recurring Price ID for Reliablzz Tools Pro |

## Verification Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run build       # next build (statically generates all 21 /tools/[slug] routes)
```

## Deploy on Vercel & Attach `tools.reliablzz.com`

1. Push this repository to `https://github.com/Lukilion/rz-tools`.
2. Import the repository in Vercel (Framework Preset: **Next.js**).
3. Add environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Deploy and verify the Vercel preview URL (`*.vercel.app`) first—test `/` search, a freemium tool, `pdf-to-image` worker loading, `/sitemap.xml`, and `/robots.txt`.
5. Under **Project Settings → Domains**, add `tools.reliablzz.com`, then create a DNS `CNAME` record for `tools` pointing to `cname.vercel-dns.com`.
6. Once live, submit `https://tools.reliablzz.com/sitemap.xml` in Google Search Console (`hassantareen001@gmail.com`).
