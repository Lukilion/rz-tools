import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="font-editorial text-5xl font-semibold text-[#18191B] dark:text-white/90 tabular-nums">
        404
      </p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-3xl">
        This Tool or Page Could Not Be Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5F6268] dark:text-[#9da7b3]">
        The link may have moved or been mistyped. Return to the Reliablzz Tools hub
        to search all 21 browser-native utilities.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Tools Hub
        </Link>
        <Link href="/pricing" className="btn-secondary">
          View Pricing
        </Link>
      </div>
    </div>
  );
}
