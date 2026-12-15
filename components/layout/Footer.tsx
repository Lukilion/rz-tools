import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';
import {
  AGENCY_URL,
  BRAND_HUB_URL,
  BRAND_LOGO_SRC,
  BRAND_NAME,
  BRAND_TAGLINE,
  FOUNDER_URL,
  MARKETPLACE_CTA_LONG,
  MARKETPLACE_URL,
} from '@/lib/siteConfig';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-[#E4E5E7] bg-white dark:border-white/12 dark:bg-[#2b313b]/85 dark:backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src={BRAND_LOGO_SRC}
                alt="Reliablz official logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-[family-name:var(--font-jakarta)] text-base font-bold text-[#18191B] dark:text-white">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="mt-2 text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
              {BRAND_TAGLINE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6268] dark:text-[#c2cbd4]">
              Unrestricted browser-native PDF instruments, AI image tools, OCR,
              and everyday utilities. Files never leave your device.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={MARKETPLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#18191B] underline underline-offset-4 hover:opacity-80 dark:text-white"
              >
                {MARKETPLACE_CTA_LONG} Hire an Expert
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={BRAND_HUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#5F6268] hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:text-white transition-colors"
              >
                Brand System · brand.reliablzz.com
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={AGENCY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#5F6268] hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:text-white transition-colors"
              >
                Reliablz Agency · reliablzz.com
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={FOUNDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#5F6268] hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:text-white transition-colors"
              >
                Founder &amp; CEO · hasan.reliablzz.com
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* All 5 Tool Categories for SEO Internal Linking */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-5">
            {TOOL_CATEGORIES.map((category) => {
              const tools = TOOLS_CATALOG.filter(
                (item) => item.category === category.id
              );
              return (
                <div key={category.id}>
                  <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">
                    {category.title}
                  </h2>
                  <ul className="mt-3 space-y-1.5">
                    {tools.map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          href={`/tools/${tool.slug}`}
                          className="text-xs text-[#5F6268] transition-colors hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:text-white"
                        >
                          {tool.shortTitle}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E4E5E7] pt-8 text-xs text-[#5F6268] dark:border-white/12 dark:text-[#c2cbd4] sm:flex-row sm:items-center">
          <p>
            &copy; {year} Reliablz. All file conversions run locally in your browser.
          </p>
          <nav
            aria-label="Footer legal and utility links"
            className="flex flex-wrap items-center gap-5"
          >
            <Link href="/about" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/sitemap.xml" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
              Sitemap
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
