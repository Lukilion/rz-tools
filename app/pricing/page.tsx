import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { buildPageSocialMetadata } from '@/lib/siteConfig';

const title = 'Access & Plans — 43 Free Unlimited Tools | Reliablz Tools';
const description =
  'All 43 Reliablz Tools are currently 100% free with zero usage limits, batch ZIP downloads, and 15-minute local download caching.';

export const metadata: Metadata = {
  title,
  description,
  ...buildPageSocialMetadata(title, description, '/pricing'),
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="rz-card p-8 sm:p-10">
        <p className="text-xs font-semibold text-[#5F6268] dark:text-[#95979D]">Reliablz Tools Access</p>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
          Every Tool Is Free &amp; Unrestricted
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5F6268] dark:text-[#95979D]">
          Usage limits and paid plans are currently switched off. Enjoy unlimited
          conversions, batch ZIP exports, live global currency rates, and 15-minute
          local download caching across all 43 tools.
        </p>

        <ul className="mt-6 space-y-2.5 border-y border-[#E4E5E7] dark:border-[#2A2C30] py-5 text-sm text-[#2E3035] dark:text-[#E4E5E7]">
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#18191B] dark:text-white shrink-0" />
            Unlimited conversions &amp; batch ZIP downloads
          </li>
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#18191B] dark:text-white shrink-0" />
            Files saved in browser cache &amp; cookies for 15 minutes across refreshes
          </li>
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#18191B] dark:text-white shrink-0" />
            100% client-side privacy — zero server file uploads
          </li>
        </ul>

        <div className="mt-6">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Open All 43 Tools
          </Link>
        </div>
      </div>
    </div>
  );
}
