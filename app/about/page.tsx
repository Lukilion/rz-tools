import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  BRAND_HUB_URL,
  MARKETPLACE_URL,
  buildPageSocialMetadata,
} from '@/lib/siteConfig';

const title = 'About Reliablz Tools — 43 Private Browser Utilities';
const description =
  'Learn how Reliablz Tools powers 43 fast, zero-upload image, PDF, OCR, and freelance workflows alongside the Reliablz freelance marketplace.';

export const metadata: Metadata = {
  title,
  description,
  ...buildPageSocialMetadata(title, description, '/about'),
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6268] dark:text-[#95979D]">
        Bringing Visions to Life
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
        About Reliablz Tools
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#2E3035] dark:text-[#E5E7EB]">
        <p>
          <strong className="text-[#18191B] dark:text-white">Reliablz Tools</strong> (tools.reliablzz.com)
          is the browser-native productivity companion to the{' '}
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#18191B] dark:text-white underline underline-offset-4"
          >
            Reliablz Expert Marketplace
          </a>
          . Built for independent designers, engineers, writers, and agency founders,
          it brings 43 daily file converters, PDF instruments, OCR engines, and business
          utilities together in one fast, distraction-free workspace.
        </p>
        <p>
          Most online file converters upload sensitive client contracts, mockups, and
          invoices to remote servers. Reliablz Tools takes the opposite approach: every
          image conversion, PDF merge or split, favicon pack, QR code, and Web Crypto
          password runs strictly inside your local browser memory—with converted files
          retained in your local browser cache for 15 minutes so you can re-download
          even after refreshing.
        </p>
        <p>
          All 43 tools are currently open for unrestricted use with zero sign-up barriers,
          styled with the official{' '}
          <a
            href={BRAND_HUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#18191B] dark:text-white underline underline-offset-4"
          >
            Reliablz brand system
          </a>
          .
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/" className="btn-primary">
            Explore All 43 Tools
          </Link>
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Got a Complicated Task? Hire an Expert
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
