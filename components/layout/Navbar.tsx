'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Crown, Menu, X } from 'lucide-react';
import { useQuota } from '@/context/QuotaContext';
import { MARKETPLACE_URL } from '@/lib/siteConfig';

const NAV_LINKS = [
  { href: '/#image-converters', label: 'Image Tools' },
  { href: '/#pdf-suite', label: 'PDF Suite' },
  { href: '/#free-utilities', label: 'Free Utilities' },
  { href: '/pricing', label: 'Pricing' },
];

export function Navbar() {
  const pathname = usePathname();
  const { hydrated, isPro, sessionsRemaining, dailyLimit, openUpgradeModal } =
    useQuota();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/12 bg-[#353c47]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark + wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white focus-visible:rounded-lg"
        >
          <img
            src="/reliablzz-logo.png"
            alt="Reliablzz circular monogram logo"
            width={34}
            height={34}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-white/25"
            referrerPolicy="no-referrer"
          />
          <span className="font-[family-name:var(--font-jakarta)] text-base font-semibold tracking-tight text-white">
            Reliablzz Tools
          </span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#e1e4e6]"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                  active ? 'text-white underline underline-offset-4' : ''
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-[#9da7b3] transition-colors hover:text-white"
          >
            Marketplace
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>

        {/* Zone 3: Session quota readout + Primary Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {hydrated ? (
            isPro ? (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:underline underline-offset-4"
                aria-label="Reliablzz Tools Pro plan active"
              >
                <Crown className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                Pro Unlimited
              </Link>
            ) : (
              <>
                <span
                  className="text-xs text-[#e1e4e6] tabular-nums whitespace-nowrap shrink-0"
                  aria-live="polite"
                >
                  {sessionsRemaining}/{dailyLimit} free today
                </span>
                <button
                  type="button"
                  onClick={() => openUpgradeModal()}
                  className="btn-primary !px-4 !py-2 !text-xs"
                >
                  Go Pro
                </button>
              </>
            )
          ) : (
            <span className="text-xs text-[#9da7b3] tabular-nums whitespace-nowrap">
              3/3 free today
            </span>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/12 bg-[#2b313b]/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-[#e1e4e6] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 py-1.5 text-sm text-[#9da7b3] hover:text-white"
            >
              Reliablzz Marketplace
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <div className="mt-2 flex items-center justify-between border-t border-white/12 pt-3">
              {isPro ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-white">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  Pro Unlimited Active
                </span>
              ) : (
                <>
                  <span className="text-xs text-[#e1e4e6] tabular-nums">
                    {sessionsRemaining}/{dailyLimit} free sessions left today
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openUpgradeModal();
                    }}
                    className="btn-primary !px-4 !py-2 !text-xs"
                  >
                    Go Pro
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
