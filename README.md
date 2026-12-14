# Reliablz Tools (`tools.reliablzz.com`)

A production-ready, mobile-first suite of **21 browser-native image, PDF, and freelance utility tools** built with **Next.js (App Router) + TypeScript + Tailwind CSS**, styled with the official **Reliablz** design system (`https://brand.reliablzz.com`) and built for **Reliablz** (`https://reliablzz.com`).

Every file conversion and utility runs **100% client-side in the browser**—no files are ever uploaded to a server. Converted files are automatically cached locally for **15 minutes** (IndexedDB + Cache Storage + metadata cookie) so users can still download them even after refreshing the page.

## Key Capabilities

- **Official Reliablz Brand System (`brand.reliablzz.com`)**: 97/3 monochrome slate discipline (`#0E0F12` canvas, `#1A1B1E` cards, `#2A2C30` borders, pure white `#FFFFFF` primary CTAs) with surgical purple gradient reserved strictly for the Reliablz mark, active toggles, and progress fills.
- **Unrestricted Access by Default**: Daily session limits and premium checkout UI are toggled off in `/lib/featureFlags.ts` (and configurable via Firebase Firestore `appSettings/global`) so users can use all 21 tools freely.
- **15-Minute Local Download Persistence**: All converted images, PDFs, favicons, and QR exports are cached in browser IndexedDB + Cache Storage + `rz_cached_files_v1` cookie for 15 minutes with a live countdown tray (`CachedDownloadsTray`).
- **Live Google Finance Currency Backend (`GET /api/currency`)**: Pulls live quotes from Google Finance + global exchange feeds covering **155+ official ISO 4217 world currencies** with instant country/code search and offline fallback.
- **Auto-Keyboard Calculator**: Immediately accepts desktop keyboard and mobile virtual keyboard inputs on open, alongside Scientific and Percentage/Margin modes.
- **Firebase Firestore Integration**: Configured in `firebase-applet-config.json` & `firestore.rules` for backend feature flags (`appSettings`), currency metadata (`currencyRates`), and signed-in contact submissions (`contactSubmissions`).

## Included Tools (21 Total)

### Image Converters
- `jpg-to-png`, `png-to-jpg`, `webp-converter`, `gif-converter` (`gifenc`), `svg-converter` (1×–4×)

### PDF Suite
- `image-to-pdf`, `pdf-to-image` (`pdfjs-dist` with self-hosted `/pdf.worker.min.mjs`), `merge-pdf`, `split-pdf`, `compress-pdf` (`pdf-lib`)

### Image Studio
- `compress-image`, `resize-image`, `favicon-generator` (16/32/180/192/512 PNG + `site.webmanifest` + ZIP)

### Utilities
- `invoice-generator`, `currency-converter` (Google Finance + all countries), `unit-converter`, `pixels-to-cm`, `calculator` (auto-keyboard), `qr-code-generator`, `color-contrast-converter`, `dev-seo-utilities`

## Local Development Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Self-Hosted PDF.js Worker
`public/pdf.worker.min.mjs` is copied from `node_modules/pdfjs-dist/build/pdf.worker.min.mjs`.

## Verification Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint . (includes firestore.rules check)
npm run build       # next build (statically generates all 21 /tools/[slug] routes)
```

## Deploy on Vercel & Attach `tools.reliablzz.com`

1. Push to `https://github.com/Lukilion/rz-tools` and import into Vercel (**Next.js**).
2. Add optional environment variables from `.env.example` under **Project Settings → Environment Variables**.
3. Deploy and verify the preview URL (`*.vercel.app`) first.
4. Under **Project Settings → Domains**, add `tools.reliablzz.com` and create a DNS `CNAME` for `tools` pointing to `cname.vercel-dns.com`.
5. Submit `https://tools.reliablzz.com/sitemap.xml` in Google Search Console (`hassantareen001@gmail.com`).
