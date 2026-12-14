import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MARKETPLACE_URL, buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'About Reliablzz Tools — Private Browser Suite',
  description:
    'Learn how Reliablzz Tools powers fast, zero-upload image, PDF, and freelance workflows alongside the Reliablzz freelance marketplace.',
  alternates: {
    canonical: buildCanonical('/about'),
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="font-editorial text-xl italic text-[#e1e4e6]">Our Philosophy</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        About Reliablzz Tools
      </h1>

      <div className="glass-card mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#e1e4e6]">
        <p>
          <strong className="text-white">Reliablzz Tools</strong> (tools.reliablzz.com)
          is the browser-native productivity companion to the{' '}
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white underline underline-offset-4"
          >
            Reliablzz freelance marketplace
          </a>
          . Built for independent designers, engineers, writers, and agency founders,
          it consolidates 21 daily file converters, PDF instruments, and business
          utilities into a single serene workspace.
        </p>
        <p>
          Most online file converters upload your sensitive client contracts,
          unreleased mockups, and invoices to opaque remote servers. Reliablzz Tools
          takes the opposite approach: every image conversion, PDF merge/split,
          favicon build, QR code, and cryptographic password executes strictly inside
          your local browser memory.
        </p>
        <p>
          Eight daily freelance utilities—including our Print-to-PDF Invoice
          Generator, Currency Converter, WCAG Contrast Lab, and SERP Preview—are
          always free with no daily limits.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/" className="btn-primary">
            Explore All 21 Tools
          </Link>
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Visit Reliablzz Marketplace
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
