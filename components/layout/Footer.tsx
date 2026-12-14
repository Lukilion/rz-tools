import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';
import {
  BRAND_HUB_URL,
  BRAND_LOGO_SRC,
  BRAND_NAME,
  BRAND_TAGLINE,
  MARKETPLACE_URL,
} from '@/lib/siteConfig';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-[#2A2C30] bg-[#0B0C0E]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src={BRAND_LOGO_SRC}
                alt="Reliablz official logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-[family-name:var(--font-jakarta)] text-base font-bold text-white">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="mt-2 text-xs font-medium text-[#E4E5E7]">
              {BRAND_TAGLINE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#95979D]">
              Unrestricted browser-native image converters, PDF instruments, and
              everyday freelance utilities. Files never leave your device.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={MARKETPLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-white underline underline-offset-4 hover:opacity-80"
              >
                reliablzz.com
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={BRAND_HUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#95979D] hover:text-white transition-colors"
              >
                Brand System · brand.reliablzz.com
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* All Tool Categories for SEO Internal Linking */}
          {TOOL_CATEGORIES.map((category) => {
            const tools = TOOLS_CATALOG.filter(
              (item) => item.category === category.id
            );
            return (
              <div key={category.id}>
                <h2 className="text-sm font-semibold text-white">
                  {category.title}
                </h2>
                <ul className="mt-3.5 space-y-2">
                  {tools.map((tool) => (
                    <li key={tool.slug}>
                      <Link
                        href={`/tools/${tool.slug}`}
                        className="text-sm text-[#95979D] transition-colors hover:text-white"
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

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#2A2C30] pt-8 text-xs text-[#95979D] sm:flex-row sm:items-center">
          <p>
            &copy; {year} Reliablz. All file conversions run locally in your browser.
          </p>
          <nav
            aria-label="Footer legal and utility links"
            className="flex flex-wrap items-center gap-5"
          >
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
