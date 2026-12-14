'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  Code2,
  Coins,
  Crop,
  Crown,
  FileImage,
  FileMinus,
  FilePlus2,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  Minimize2,
  Palette,
  QrCode,
  Receipt,
  Ruler,
  Scale,
  Scissors,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  HUB_FAQS,
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  type ToolCategory,
  type ToolKind,
} from '@/data/toolsCatalog';
import { useQuota } from '@/context/QuotaContext';

function ToolIcon({ kind }: { kind: ToolKind }) {
  const cls = 'h-5 w-5 text-white/90';
  switch (kind) {
    case 'jpg-to-png':
    case 'png-to-jpg':
    case 'webp-converter':
      return <ImageIcon className={cls} aria-hidden="true" />;
    case 'gif-converter':
      return <Film className={cls} aria-hidden="true" />;
    case 'svg-converter':
      return <Layers className={cls} aria-hidden="true" />;
    case 'image-to-pdf':
    case 'pdf-to-image':
      return <FileImage className={cls} aria-hidden="true" />;
    case 'merge-pdf':
      return <FilePlus2 className={cls} aria-hidden="true" />;
    case 'split-pdf':
      return <Scissors className={cls} aria-hidden="true" />;
    case 'compress-pdf':
      return <FileMinus className={cls} aria-hidden="true" />;
    case 'compress-image':
      return <Minimize2 className={cls} aria-hidden="true" />;
    case 'resize-image':
      return <Crop className={cls} aria-hidden="true" />;
    case 'favicon-generator':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'invoice-generator':
      return <Receipt className={cls} aria-hidden="true" />;
    case 'currency-converter':
      return <Coins className={cls} aria-hidden="true" />;
    case 'unit-converter':
      return <Scale className={cls} aria-hidden="true" />;
    case 'pixels-to-cm':
      return <Ruler className={cls} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={cls} aria-hidden="true" />;
    case 'qr-code-generator':
      return <QrCode className={cls} aria-hidden="true" />;
    case 'color-contrast-converter':
      return <Palette className={cls} aria-hidden="true" />;
    case 'dev-seo-utilities':
      return <Code2 className={cls} aria-hidden="true" />;
    default:
      return <FileText className={cls} aria-hidden="true" />;
  }
}

function slugifyCategory(cat: ToolCategory): string {
  return cat.toLowerCase().replace(/\s+/g, '-');
}

export function HomeHub() {
  const { isPro, openUpgradeModal } = useQuota();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ToolCategory>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return TOOLS_CATALOG.filter((tool) => {
      const matchesCategory =
        activeCategory === 'All' || tool.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.shortTitle.toLowerCase().includes(normalizedQuery) ||
        tool.tagline.toLowerCase().includes(normalizedQuery) ||
        tool.category.toLowerCase().includes(normalizedQuery) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [activeCategory, normalizedQuery]);

  const visibleCategories = useMemo(() => {
    return TOOL_CATEGORIES.map((cat) => ({
      ...cat,
      tools: filteredTools.filter((t) => t.category === cat.id),
    })).filter((cat) => cat.tools.length > 0);
  }, [filteredTools]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[20px] border border-white/15 bg-white/[0.05] p-6 sm:p-10 lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          aria-hidden="true"
        >
          <img
            src="/og-backdrop.jpg"
            alt=""
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b313b] via-[#353c47]/85 to-[#2b313b]/65" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <p className="font-editorial text-xl italic text-[#e1e4e6]">
            Reliablzz Precision Suite
          </p>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            Browser-Native File &amp; Freelance Tools. Zero Uploads.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e1e4e6] sm:text-lg">
            Convert images, edit PDFs, generate invoices, and validate contrast
            entirely inside your browser. Crafted by Reliablzz for designers,
            developers, and independent teams.
          </p>

          {/* Instant Search Bar */}
          <div className="mt-7 max-w-xl">
            <label htmlFor="tool-search" className="sr-only">
              Search Reliablzz tools
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9da7b3]"
                aria-hidden="true"
              />
              <input
                id="tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 21 tools — e.g. PNG to JPG, Merge PDF, Invoice, QR…"
                className="w-full rounded-full border border-white/20 bg-[#232831]/80 py-3.5 pl-11 pr-11 text-sm text-white placeholder-[#9da7b3] backdrop-blur-md transition-colors focus:border-white/50 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#9da7b3] hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quiet Unboxed Trust Metadata */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9da7b3]">
            <span className="inline-flex items-center gap-1.5 text-[#e1e4e6]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              100% client-side privacy
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">21 browser tools</span>
            <span aria-hidden="true">·</span>
            <span>8 always-free utilities</span>
            <span aria-hidden="true">·</span>
            <span>No signup required</span>
          </div>
        </div>
      </section>

      {/* Interactive Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter tools by category"
        className="mt-10 flex flex-wrap items-center gap-2"
      >
        {(['All', ...TOOL_CATEGORIES.map((c) => c.id)] as const).map((cat) => {
          const isSelected = activeCategory === cat;
          const count =
            cat === 'All'
              ? TOOLS_CATALOG.length
              : TOOLS_CATALOG.filter((t) => t.category === cat).length;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white text-[#242a33]'
                  : 'border border-white/15 bg-white/[0.05] text-[#e1e4e6] hover:bg-white/[0.11] hover:text-white'
              }`}
            >
              {cat} <span className="tabular-nums opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Categorized Tool Sections */}
      {visibleCategories.length === 0 ? (
        <div className="glass-card mt-8 p-10 text-center">
          <p className="text-lg font-medium text-white">
            No tools matched &ldquo;{query}&rdquo;
          </p>
          <p className="mt-2 text-sm text-[#9da7b3]">
            Try searching for PDF, WebP, SVG, Invoice, QR, or Color.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveCategory('All');
            }}
            className="btn-secondary mt-5"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {visibleCategories.map((section) => (
            <section
              key={section.id}
              id={slugifyCategory(section.id)}
              aria-labelledby={`heading-${slugifyCategory(section.id)}`}
              className="scroll-mt-24"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
                <div>
                  <h2
                    id={`heading-${slugifyCategory(section.id)}`}
                    className="text-2xl font-semibold tracking-tight text-white"
                  >
                    {section.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#9da7b3]">
                    {section.subtitle}
                  </p>
                </div>
                <span className="text-xs text-[#9da7b3] tabular-nums whitespace-nowrap">
                  {section.tools.length}{' '}
                  {section.tools.length === 1 ? 'tool' : 'tools'} ·{' '}
                  {section.id === 'Free Utilities'
                    ? 'Unlimited free'
                    : '3 free/day · Unlimited Pro'}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {section.tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="glass-card glass-card-hover group flex flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.07]">
                          <ToolIcon kind={tool.kind} />
                        </div>
                        <span className="text-xs text-[#9da7b3] whitespace-nowrap">
                          {tool.quotaTier === 'always_free'
                            ? 'Always Free'
                            : tool.badge}
                        </span>
                      </div>

                      <h3 className="mt-4 text-base font-semibold text-white group-hover:text-white">
                        {tool.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9da7b3]">
                        {tool.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs font-medium text-[#e1e4e6]">
                      <span>Open tool</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Free vs Pro Comparison Banner */}
      <section
        aria-labelledby="plans-banner-heading"
        className="glass-card mt-20 p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-editorial text-lg italic text-[#e1e4e6]">
              Simple, Transparent Access
            </p>
            <h2
              id="plans-banner-heading"
              className="mt-1 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              Start Free. Upgrade Only When You Batch.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9da7b3]">
              Every utility runs locally with zero server retention. Keep Free
              forever for quick daily conversions, or unlock Pro for high-volume
              agency batches.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isPro ? (
                <Link href="/pricing" className="btn-primary">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  Manage Pro Plan
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openUpgradeModal()}
                  className="btn-primary"
                >
                  Upgrade to Pro — $9/mo
                </button>
              )}
              <Link href="/pricing" className="btn-secondary">
                Compare Plans
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-2xl border border-white/12 bg-black/15 p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-base font-semibold text-white">Free</h3>
                <span className="text-lg font-semibold text-white tabular-nums">
                  $0
                </span>
              </div>
              <p className="mt-1 text-xs text-[#9da7b3]">
                For individual daily tasks
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#e1e4e6]">
                <li className="flex items-center gap-2 tabular-nums">
                  <Check className="h-4 w-4 shrink-0 text-[#9da7b3]" />
                  3 file-tool sessions per day
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-[#9da7b3]" />
                  1 file per session (2 for Merge PDF)
                </li>
                <li className="flex items-center gap-2 tabular-nums">
                  <Check className="h-4 w-4 shrink-0 text-[#9da7b3]" />
                  Up to 5 MB per file
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-[#9da7b3]" />
                  All 8 Free Utilities unlimited
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/25 bg-white/[0.08] p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="flex items-center gap-1.5 text-base font-semibold text-white">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  Pro
                </h3>
                <span className="text-lg font-semibold text-white tabular-nums">
                  $9<span className="text-xs font-normal text-[#9da7b3]">/mo</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-[#e1e4e6]">
                For studios, agencies &amp; power freelancers
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  Unlimited sessions every day
                </li>
                <li className="flex items-center gap-2 tabular-nums">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  Up to 20 files per batch + ZIP export
                </li>
                <li className="flex items-center gap-2 tabular-nums">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  Up to 100 MB per file
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  Zero uploads · 100% browser privacy
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Hub FAQ Section */}
      <section aria-labelledby="hub-faq-heading" className="mt-20">
        <div className="max-w-2xl">
          <h2
            id="hub-faq-heading"
            className="text-2xl font-semibold tracking-tight text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-1.5 text-sm text-[#9da7b3]">
            Privacy, browser processing, and quota details at a glance.
          </p>
        </div>

        <div className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/13 bg-white/[0.05] backdrop-blur-md">
          {HUB_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.question} className="px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-white sm:text-base cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#9da7b3] transition-transform duration-150 ${
                      expanded ? 'rotate-180 text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <p className="mt-3 text-sm leading-relaxed text-[#e1e4e6]">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
