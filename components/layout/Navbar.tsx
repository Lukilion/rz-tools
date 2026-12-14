'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BRAND_LOGO_SRC, BRAND_NAME, MARKETPLACE_URL } from '@/lib/siteConfig';

const NAV_LINKS = [
  { href: '/#image-converters', label: 'Image Tools' },
  { href: '/#pdf-suite', label: 'PDF Suite' },
  { href: '/#image-studio', label: 'Image Studio' },
  { href: '/#free-utilities', label: 'Utilities' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#2A2C30] bg-[#0E0F12]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Official Reliablz circular mark + wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white focus-visible:rounded-lg"
        >
          <img
            src={BRAND_LOGO_SRC}
            alt="Reliablz official logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-contain"
            referrerPolicy="no-referrer"
          />
          <span className="font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight text-white">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#95979D]"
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
        </nav>

        {/* Zone 3: Single primary action linking back to Reliablz Marketplace */}
        <div className="hidden md:flex items-center shrink-0">
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary !px-4 !py-2 !text-xs"
          >
            reliablzz.com
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A2C30] bg-[#1A1B1E] text-white md:hidden cursor-pointer"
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
          className="border-t border-[#2A2C30] bg-[#1A1B1E] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-[#E4E5E7] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center justify-center gap-1.5 btn-secondary !py-2 !text-xs"
            >
              Visit reliablzz.com
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
