import type { Metadata } from 'next';
import { buildPageSocialMetadata } from '@/lib/siteConfig';

const title = 'Privacy Policy — Zero-Upload Processing | Reliablz Tools';
const description =
  'Reliablz Tools processes images, PDFs, and documents locally in your browser with 15-minute local download caching and zero server file uploads.';

export const metadata: Metadata = {
  title,
  description,
  ...buildPageSocialMetadata(title, description, '/privacy'),
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6268] dark:text-[#95979D]">
        Zero-Upload Commitment
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#2E3035] dark:text-[#E5E7EB]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">1. Local Browser Processing</h2>
          <p>
            Every file you drop into Reliablz Tools—images, SVGs, GIFs, PDFs, or
            invoice logos—is processed exclusively inside your web browser using
            client-side APIs. We never upload, store, inspect, or transmit your files
            to any Reliablz server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">
            2. 15-Minute Browser Cache &amp; Cookies
          </h2>
          <p>
            To make converted downloads resilient across accidental page refreshes,
            Reliablz Tools temporarily stores your converted outputs locally in your
            browser’s IndexedDB (<code className="font-mono text-[#18191B] dark:text-white">rz_tools_file_cache_v1</code>),
            Cache Storage (<code className="font-mono text-[#18191B] dark:text-white">rz-tools-downloads-v1</code>),
            and a small metadata cookie (<code className="font-mono text-[#18191B] dark:text-white">rz_cached_files_v1</code>)
            for 15 minutes. Cached entries automatically expire after 15 minutes, or you
            can delete them immediately at any time with the &ldquo;Clear Cache&rdquo; button.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">
            3. Live Currency Rates &amp; Firebase Configuration
          </h2>
          <p>
            The Currency Converter requests live exchange rates via our server route
            (<code className="font-mono text-[#18191B] dark:text-white">/api/currency</code>), which fetches
            real-time quotes from Google Finance and global currency feeds without
            transmitting any personal user data. Application configuration and optional
            signed-in support inquiries are backed by Google Firebase Firestore.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">4. Analytics</h2>
          <p>
            When Google Analytics 4 is configured by the site operator, aggregate
            anonymized page-view metrics may be collected to improve Core Web Vitals
            and tool reliability. No file contents or local cached files are ever shared.
          </p>
        </section>
      </div>
    </div>
  );
}
