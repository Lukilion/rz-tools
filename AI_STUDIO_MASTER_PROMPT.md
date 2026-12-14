# Master Prompt for Google AI Studio (Build) — Reliablzz Tools (tools.reliablzz.com)

Copy everything below the line into Google AI Studio's Build mode.

---

You are a senior full-stack engineer and technical SEO specialist. Build a production-ready, mobile-first web app called **Reliablzz Tools** that will be hosted at **https://tools.reliablzz.com** (a sibling of the Reliablzz freelance marketplace at reliablzz.com). Use **Next.js (App Router) + TypeScript + Tailwind CSS**, deployable on Vercel. Everything must run **client-side in the browser** (no file uploads to a server), except an optional Stripe checkout API route.

## 1. Brand & design
- Brand: **Reliablzz**. Neoclassical slate luxury look: background gradient #48505d → #353c47 → #2b313b, white headings, text #e1e4e6, muted #9da7b3.
- Glassmorphism cards (translucent white 6%, blur 14px, 1px border rgba(255,255,255,.13), 16px radius), pill buttons (white primary with slate text; frosted secondary).
- Fonts: Inter (body), Plus Jakarta Sans (headings), Cormorant Garamond (editorial accents).
- Logo: circular Reliablz logo at `/reliablzz-logo.png` (placeholder allowed). Fully responsive, accessible (WCAG AA, keyboard nav, aria labels), dark UI.

## 2. Pages
- `/` hub: hero, instant search, category sections, tool cards, Free-vs-Pro comparison banner, FAQ.
- `/tools/[slug]` one page per tool (statically generated via `generateStaticParams`): interactive tool, "How to use" steps, FAQs, related tools.
- `/pricing`: Free vs Pro plans.
- Legal/utility: `/about`, `/privacy`, `/terms`, `/contact`, custom 404.
- Navbar (shows remaining free sessions / Pro badge, link back to reliablzz.com marketplace) and SEO footer (all tool links).

## 3. Freemium quota system
Tools have a `quotaTier`: `freemium` or `always_free`.
- **Free plan (freemium tools):** 3 sessions per day per user, 1 file per session, max 5 MB per file. Counter stored in localStorage (`rz_tools_quota_v1`), resets daily (YYYY-MM-DD). A session is consumed only on a successful conversion.
- **Pro plan:** unlimited sessions/day, up to 20 files per batch (download as ZIP), up to 100 MB per file.
- When the limit is hit, show an Upgrade modal. `POST /api/checkout` creates a Stripe Checkout session if `STRIPE_SECRET_KEY` is set; otherwise falls back to a demo "activate Pro" mode.
- **Always-free tools never consume quota.**

## 4. Tools (all in-browser)
**Freemium (quota applies):**
1. `jpg-to-png`, `png-to-jpg`, `webp-converter` (PNG/JPG/WebP, canvas based)
2. `gif-converter` (PNG/JPG/WebP ↔ GIF using `gifenc`)
3. `svg-converter` (SVG → PNG/JPG/WebP at 1x–4x)
4. `image-to-pdf`, `pdf-to-image` (PDF → PNG/JPG using `pdfjs-dist`, worker self-hosted at `/pdf.worker.min.mjs`)
5. `merge-pdf`, `split-pdf`, `compress-pdf` (`pdf-lib`)
6. `compress-image`, `resize-image` (quality/dimension controls)
7. `favicon-generator` (16/32/180/512 PNG + ZIP via `jszip`)

**Always free (unlimited):**
8. `invoice-generator` — business/client details, optional logo, line items, tax, discount, currency, print-to-PDF styles.
9. `currency-converter` — live exchange-rate API with offline fallback rates.
10. `unit-converter` — length, weight, temperature, speed, area, storage.
11. `pixels-to-cm` — PX ↔ CM/MM/IN/PT/REM with 72/96/150/300 DPI.
12. `calculator` — standard, scientific, percentage/margin.
13. `qr-code-generator` — custom colors, SVG + PNG download (`qrcode`).
14. `color-contrast-converter` — HEX/RGB/HSL/CMYK, WCAG AA/AAA contrast, CSS gradient.
15. `dev-seo-utilities` — word counter, JSON formatter, secure password generator (Web Crypto), Google SERP preview.

Each tool UI: drag-and-drop zone, file validation against quota limits, progress state, preview, download button, clear error messages, and a note that files never leave the device.

## 5. Data model
Define a typed `TOOLS_CATALOG` (`slug, name, shortTitle, category, quotaTier, kind, badge, tagline, seoTitle, seoDescription, keywords[], steps[], faqs[]`). Categories: Image Converters, PDF Suite, Image Studio, Free Utilities. Pages, sitemap, nav, and search are all generated from this catalog.

## 6. Technical SEO (Google-ready)
- Unique `<title>` (≤60 chars) and meta description (≤160) per page; canonical URLs on `https://tools.reliablzz.com`.
- OpenGraph + Twitter cards (with a generated OG image), `metadataBase`.
- JSON-LD: `WebSite` (with SearchAction), `SoftwareApplication` (free offer), `FAQPage`, `BreadcrumbList` per tool.
- Dynamic `sitemap.xml` and `robots.txt` (allow all, link sitemap).
- Semantic HTML, single H1 per page, descriptive alt text, internal linking between related tools, fast Core Web Vitals (lazy-load heavy libs like pdfjs/gifenc with dynamic import).
- Optional env-driven Google Search Console verification meta (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) and GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`). Search Console account: hassantareen001@gmail.com.

## 7. Config & deployment
- `.env.example`: `NEXT_PUBLIC_APP_URL=https://tools.reliablzz.com`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`.
- Must pass `tsc --noEmit`, `eslint`, and `next build` with zero errors.
- Repo: https://github.com/Lukilion/rz-tools — deploy on Vercel; verify the preview URL first, then attach `tools.reliablzz.com` via a CNAME.

## 8. Deliverables
Build the complete project with all files, a README (setup, env vars, deploy steps), and keep code modular: `components/tools/*`, `context/QuotaContext.tsx`, `data/toolsCatalog.ts`, `app/tools/[slug]/page.tsx`. Build in stages: (1) layout, theme, catalog, quota, home; (2) image tools; (3) PDF tools; (4) utility tools; (5) SEO, pricing, legal pages, polish. Ask me before adding anything not listed here.
