import type { Metadata } from 'next';
import { PricingClient } from '@/components/PricingClient';
import { buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Pricing — Free vs Pro Plans | Reliablzz Tools',
  description:
    'Compare Reliablzz Tools Free and Pro plans. Use 8 utilities free forever, 3 daily file sessions free, or upgrade to Pro for unlimited 20-file batches.',
  alternates: {
    canonical: buildCanonical('/pricing'),
  },
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="font-editorial text-xl italic text-[#e1e4e6]">
          Transparent Access
        </p>
        <h1 className="mt-1 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Free Forever for Essentials. Pro for Batch Speed.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#e1e4e6]">
          Every file tool runs 100% locally in your browser with zero server uploads.
        </p>
      </header>

      <div className="mt-10">
        <PricingClient />
      </div>
    </div>
  );
}
