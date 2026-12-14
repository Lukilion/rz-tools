'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  Clock,
  Code2,
  Coins,
  Crop,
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
import { BRAND_LOGO_SRC, BRAND_TAGLINE } from '@/lib/siteConfig';

function ToolIcon({ kind }: { kind: ToolKind }) {
  const cls = 'h-5 w-5 text-white';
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
      {/* Hero Section — 97/3 Reliablz Monochrome Discipline */}
      <section className="rz-card relative overflow-hidden p-6 sm:p-10 lg:p-12">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#95979D]">
            <img
              src={BRAND_LOGO_SRC}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 rounded-full object-contain"
              referrerPolicy="no-referrer"
            />
            <span className="text-white">Reliablz</span>
            <span aria-hidden="true">·</span>
            <span>{BRAND_TAGLINE}</span>
          </div>

          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
            Unlimited Browser-Native Image, PDF &amp; Utility Tools.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#95979D] sm:text-lg">
            Convert images, merge or split PDFs, calculate live global currency
            rates, and generate invoices locally in your browser. Zero uploads,
            zero daily limits, and 15-minute local download caching.
          </p>

          {/* Instant Search Bar */}
          <div className="mt-7 max-w-xl">
            <label htmlFor="tool-search" className="sr-only">
              Search Reliablz tools
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95979D]"
                aria-hidden="true"
              />
              <input
                id="tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 21 tools — e.g. PNG to JPG, Merge PDF, Currency, Calculator…"
                className="w-full rounded-full border border-[#2A2C30] bg-[#0E0F12] py-3.5 pl-11 pr-11 text-sm text-white placeholder-[#62646A] transition-colors focus:border-white/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#95979D] hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quiet Unboxed Trust Metadata */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#95979D]">
            <span className="inline-flex items-center gap-1.5 text-white">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              100% client-side privacy
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">21 unrestricted tools</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              15-min download persistence
            </span>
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
              className={`rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white text-[#0E0F12]'
                  : 'border border-[#2A2C30] bg-[#1A1B1E] text-[#95979D] hover:border-white/25 hover:text-white'
              }`}
            >
              {cat} <span className="tabular-nums opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Categorized Tool Sections */}
      {visibleCategories.length === 0 ? (
        <div className="rz-card mt-8 p-10 text-center">
          <p className="text-lg font-semibold text-white">
            No tools matched &ldquo;{query}&rdquo;
          </p>
          <p className="mt-2 text-sm text-[#95979D]">
            Try searching for PDF, WebP, SVG, Currency, Calculator, QR, or Color.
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
              <div className="flex flex-col justify-between gap-2 border-b border-[#2A2C30] pb-4 sm:flex-row sm:items-end">
                <div>
                  <h2
                    id={`heading-${slugifyCategory(section.id)}`}
                    className="text-2xl font-bold tracking-tight text-white"
                  >
                    {section.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#95979D]">
                    {section.subtitle}
                  </p>
                </div>
                <span className="text-xs text-[#62646A] tabular-nums whitespace-nowrap">
                  {section.tools.length}{' '}
                  {section.tools.length === 1 ? 'tool' : 'tools'} · Free &amp; Unlimited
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
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A2C30] bg-[#0E0F12]">
                          <ToolIcon kind={tool.kind} />
                        </div>
                        <span className="text-xs text-[#95979D] whitespace-nowrap">
                          {tool.badge}
                        </span>
                      </div>

                      <h3 className="mt-4 text-base font-bold text-white">
                        {tool.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#95979D]">
                        {tool.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#2A2C30] pt-3.5 text-xs font-semibold text-white">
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

      {/* Hub FAQ Section */}
      <section aria-labelledby="hub-faq-heading" className="mt-20">
        <div className="max-w-2xl">
          <h2
            id="hub-faq-heading"
            className="text-2xl font-bold tracking-tight text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-1.5 text-sm text-[#95979D]">
            Privacy, browser processing, and 15-minute local download caching at a glance.
          </p>
        </div>

        <div className="mt-6 divide-y divide-[#2A2C30] rounded-2xl border border-[#2A2C30] bg-[#1A1B1E]">
          {HUB_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.question} className="px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-white sm:text-base cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#95979D] transition-transform duration-150 ${
                      expanded ? 'rotate-180 text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <p className="mt-3 text-sm leading-relaxed text-[#95979D]">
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
