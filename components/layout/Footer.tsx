import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '@/data/toolsCatalog';
import { MARKETPLACE_URL } from '@/lib/siteConfig';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-white/12 bg-[#242a33]/80">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/reliablzz-logo.png"
                alt="Reliablzz circular logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-white/25"
                referrerPolicy="no-referrer"
              />
              <span className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                Reliablzz Tools
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#9da7b3]">
              Browser-native image converters, PDF instruments, and always-free
              freelance utilities. Files never leave your device.
            </p>
            <a
              href={MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-white hover:underline underline-offset-4"
            >
              Visit reliablzz.com
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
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
                        className="text-sm text-[#9da7b3] transition-colors hover:text-white"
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

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#9da7b3] sm:flex-row sm:items-center">
          <p>
            &copy; {year} Reliablzz. All conversions execute locally in your browser.
          </p>
          <nav aria-label="Footer legal and utility links" className="flex flex-wrap items-center gap-5">
            <Link href="/pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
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
