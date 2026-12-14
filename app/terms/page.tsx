import type { Metadata } from 'next';
import { buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Terms of Service | Reliablzz Tools',
  description:
    'Terms governing usage of Reliablzz Tools browser converters, PDF utilities, and Pro subscriptions at tools.reliablzz.com.',
  alternates: {
    canonical: buildCanonical('/terms'),
  },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="font-editorial text-xl italic text-[#e1e4e6]">Legal Terms</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Terms of Service
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#e1e4e6]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using Reliablzz Tools at tools.reliablzz.com, you agree
            to these Terms of Service. All utilities are provided as browser-native
            software for lawful personal and commercial freelance work.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">2. Ownership of Content</h2>
          <p>
            You retain 100% ownership and intellectual property rights over every
            image, PDF, invoice, QR code, and document processed in your browser.
            Reliablzz claims zero rights to your files and never receives copies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">3. Free &amp; Pro Plans</h2>
          <p>
            Free tier accounts receive 3 freemium file-tool sessions per day (up to
            5 MB per file) plus unlimited access to always-free utilities. Pro
            subscriptions unlock unlimited daily sessions, up to 20 files per batch,
            and up to 100 MB per file, billed via Stripe when live billing is enabled.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">4. Disclaimer</h2>
          <p>
            Tools are provided &ldquo;as is&rdquo; without warranty of uninterrupted
            availability. Always keep original backups of mission-critical PDFs,
            financial invoices, and print files.
          </p>
        </section>
      </div>
    </div>
  );
}
