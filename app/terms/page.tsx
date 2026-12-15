import type { Metadata } from 'next';
import { buildPageSocialMetadata } from '@/lib/siteConfig';

const title = 'Terms of Service | Reliablz Tools';
const description =
  'Terms governing usage of all 43 Reliablz Tools browser converters, PDF utilities, and web instruments at tools.reliablzz.com.';

export const metadata: Metadata = {
  title,
  description,
  ...buildPageSocialMetadata(title, description, '/terms'),
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6268] dark:text-[#95979D]">
        Legal Terms
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
        Terms of Service
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#2E3035] dark:text-[#E5E7EB]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using Reliablz Tools at tools.reliablzz.com, you agree
            to these Terms of Service. All utilities are provided as browser-native
            software for lawful personal and commercial freelance work.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">2. Ownership of Content</h2>
          <p>
            You retain 100% ownership and intellectual property rights over every
            image, PDF, invoice, QR code, and document processed in your browser.
            Reliablz claims zero rights to your files and never receives copies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">3. Open Access &amp; Fair Use</h2>
          <p>
            All 43 Reliablz Tools utilities are currently available without daily
            session caps or subscriptions. Please use our live currency endpoint and
            browser tools responsibly and avoid automated scraping or abuse.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#18191B] dark:text-white">4. Disclaimer</h2>
          <p>
            Tools and exchange-rate quotes are provided &ldquo;as is&rdquo; for
            informational and productivity purposes. Always keep original backups of
            mission-critical PDFs, invoices, and print files.
          </p>
        </section>
      </div>
    </div>
  );
}
