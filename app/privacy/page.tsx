import type { Metadata } from 'next';
import { buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Privacy Policy — Zero-Upload Processing | Reliablzz Tools',
  description:
    'Reliablzz Tools processes all images, PDFs, and documents locally in your browser. Read how we handle localStorage quotas and optional checkout.',
  alternates: {
    canonical: buildCanonical('/privacy'),
  },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="font-editorial text-xl italic text-[#e1e4e6]">Zero-Upload Commitment</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#e1e4e6]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">1. Local Browser Processing</h2>
          <p>
            Every file you drop into Reliablzz Tools—images, SVGs, GIFs, PDFs, or
            invoice logos—is processed exclusively inside your web browser using
            client-side APIs. We never upload, store, inspect, or transmit your files
            to any Reliablzz server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">2. Local Storage Quota Counter</h2>
          <p>
            To manage the 3 free daily sessions on freemium file tools, Reliablzz
            Tools stores a minimal JSON object in your browser’s localStorage under
            the key <code className="font-mono text-white">rz_tools_quota_v1</code>{' '}
            containing only today’s date, session count, and Pro status. You may
            clear this at any time in your browser settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">3. External Requests</h2>
          <p>
            Two optional features make standard network requests: (a) the Currency
            Converter requests public mid-market exchange rates (falling back to
            offline rates if unavailable), and (b) clicking Upgrade to Pro calls our
            optional Stripe Checkout route when Stripe billing is enabled.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">4. Analytics</h2>
          <p>
            When Google Analytics 4 is configured by the site operator, aggregate
            anonymized page-view metrics may be collected to improve Core Web Vitals
            and tool reliability. No file contents or form entries are ever shared.
          </p>
        </section>
      </div>
    </div>
  );
}
