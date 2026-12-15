'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Search,
  Shield,
  X,
} from 'lucide-react';
import {
  HUB_FAQS,
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  slugifyCategory,
  type ToolCategory,
} from '@/data/toolsCatalog';
import { CategoryThinIcon, ToolEmblemIcon } from '@/components/icons/ToolIcons';
import {
  BRAND_LOGO_SRC,
  BRAND_TAGLINE,
  MARKETPLACE_CTA_LONG,
  MARKETPLACE_CTA_SHORT,
  MARKETPLACE_URL,
} from '@/lib/siteConfig';

type SidebarSelection = ToolCategory | 'All';

const HASH_TO_CATEGORY: Record<string, ToolCategory> = TOOL_CATEGORIES.reduce(
  (acc, cat) => {
    acc[slugifyCategory(cat.id)] = cat.id;
    return acc;
  },
  {} as Record<string, ToolCategory>
);

export function HomeHub() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SidebarSelection>(
    TOOL_CATEGORIES[0].id
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // Sync active sidebar category when user navigates via URL hash (e.g. /#image-tools)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash && HASH_TO_CATEGORY[hash]) {
        setActiveCategory(HASH_TO_CATEGORY[hash]);
        setQuery('');
      }
    };

    const timer = window.setTimeout(syncFromHash, 0);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: TOOLS_CATALOG.length };
    for (const cat of TOOL_CATEGORIES) {
      map[cat.id] = TOOLS_CATALOG.filter((t) => t.category === cat.id).length;
    }
    return map;
  }, []);

  const displayedTools = useMemo(() => {
    if (isSearching) {
      return TOOLS_CATALOG.filter(
        (tool) =>
          tool.name.toLowerCase().includes(normalizedQuery) ||
          tool.shortTitle.toLowerCase().includes(normalizedQuery) ||
          tool.tagline.toLowerCase().includes(normalizedQuery) ||
          tool.category.toLowerCase().includes(normalizedQuery) ||
          tool.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
      );
    }

    if (activeCategory === 'All') {
      return TOOLS_CATALOG;
    }

    return TOOLS_CATALOG.filter((tool) => tool.category === activeCategory);
  }, [activeCategory, isSearching, normalizedQuery]);

  const activeCategoryMeta = useMemo(
    () => TOOL_CATEGORIES.find((cat) => cat.id === activeCategory) ?? null,
    [activeCategory]
  );

  const handleSelectCategory = (cat: SidebarSelection) => {
    setActiveCategory(cat);
    if (isSearching) {
      setQuery('');
    }
    if (typeof window !== 'undefined') {
      const nextHash = cat === 'All' ? '' : `#${slugifyCategory(cat)}`;
      window.history.replaceState(null, '', nextHash || '/');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      {/* Compact Authoritative Hero */}
      <section className="rz-card relative overflow-hidden p-6 sm:p-9 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#5F6268] dark:text-[#c2cbd4]">
              <img
                src={BRAND_LOGO_SRC}
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 rounded-full object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="text-[#18191B] dark:text-white">Reliablz</span>
              <span aria-hidden="true">·</span>
              <span>{BRAND_TAGLINE}</span>
            </div>

            <h1 className="mt-3.5 text-balance text-3xl font-extrabold tracking-tight text-[#18191B] dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Browser-Native PDF, Image, OCR &amp; Utility Suite.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6268] dark:text-[#d0d7df] sm:text-base">
              Choose a category from the sidebar or search all {TOOLS_CATALOG.length}{' '}
              tools. Every conversion runs locally on your device with zero uploads,
              zero limits, and 15-minute local download caching.
            </p>
          </div>

          {/* Search & Trust Metadata */}
          <div className="w-full max-w-md lg:shrink-0">
            <label htmlFor="tool-search" className="sr-only">
              Search Reliablz tools
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6268] dark:text-[#c2cbd4]"
                aria-hidden="true"
              />
              <input
                id="tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${TOOLS_CATALOG.length} tools — PDF, HEIC, OCR, EMI…`}
                className="w-full rounded-full border border-[#E4E5E7] bg-[#F7F7F7] py-3 pl-11 pr-10 text-sm text-[#18191B] placeholder-[#7A7D85] transition-colors focus:border-[#222325]/45 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#2b313b]/70 dark:text-white dark:placeholder-[#9da7b3] dark:focus:border-white/45 dark:focus:bg-[#2b313b]/90"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#5F6268] hover:bg-black/5 hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5F6268] dark:text-[#c2cbd4]">
              <span className="inline-flex items-center gap-1.5 text-[#18191B] dark:text-white">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                100% client-side
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                15-min cache
              </span>
              <span aria-hidden="true">·</span>
              <span>Free &amp; unlimited</span>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Horizontal Category Strip (< lg) */}
      <div
        role="tablist"
        aria-label="Tool categories"
        className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {TOOL_CATEGORIES.map((cat) => {
          const isSelected = !isSearching && activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => handleSelectCategory(cat.id)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#222325] text-white dark:bg-white dark:text-[#2b313b]'
                  : 'border border-[#E4E5E7] bg-white text-[#5F6268] hover:text-[#18191B] dark:border-white/14 dark:bg-white/[0.06] dark:text-[#d0d7df] dark:hover:text-white'
              }`}
            >
              <CategoryThinIcon category={cat.id} className="h-3.5 w-3.5" />
              <span>{cat.title}</span>
              <span className="tabular-nums opacity-70">
                {categoryCounts[cat.id]}
              </span>
            </button>
          );
        })}
        <button
          role="tab"
          type="button"
          aria-selected={!isSearching && activeCategory === 'All'}
          onClick={() => handleSelectCategory('All')}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            !isSearching && activeCategory === 'All'
              ? 'bg-[#222325] text-white dark:bg-white dark:text-[#2b313b]'
              : 'border border-[#E4E5E7] bg-white text-[#5F6268] hover:text-[#18191B] dark:border-white/14 dark:bg-white/[0.06] dark:text-[#d0d7df] dark:hover:text-white'
          }`}
        >
          <CategoryThinIcon category="All" className="h-3.5 w-3.5" />
          <span>All Tools</span>
          <span className="tabular-nums opacity-70">{categoryCounts.All}</span>
        </button>
      </div>

      {/* Hidden anchor targets for deep hash links */}
      {TOOL_CATEGORIES.map((cat) => (
        <span
          key={cat.id}
          id={slugifyCategory(cat.id)}
          className="scroll-mt-24"
          aria-hidden="true"
        />
      ))}

      {/* 2-Column Sidebar + Active Category Tools Workspace */}
      <div
        ref={workspaceRef}
        className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start"
      >
        {/* Left Sticky Sidebar */}
        <aside
          aria-label="Tool categories sidebar"
          className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:gap-4 lg:sticky lg:top-24"
        >
          <div className="rounded-2xl border border-[#E4E5E7] bg-white p-3 dark:border-white/13 dark:bg-white/[0.06] dark:backdrop-blur-md">
            <p className="px-3 pb-2 pt-1 text-xs font-semibold text-[#5F6268] dark:text-[#c2cbd4]">
              Categories
            </p>
            <nav
              role="tablist"
              aria-orientation="vertical"
              aria-label="Select tool category"
              className="space-y-1"
            >
              {TOOL_CATEGORIES.map((cat) => {
                const isSelected = !isSearching && activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#222325] font-semibold text-white dark:bg-white dark:text-[#2b313b]'
                        : 'font-medium text-[#2E3035] hover:bg-[#F3F4F6] hover:text-[#18191B] dark:text-[#e1e4e6] dark:hover:bg-white/10 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CategoryThinIcon
                        category={cat.id}
                        className={`h-4 w-4 shrink-0 ${
                          isSelected
                            ? 'text-white dark:text-[#2b313b]'
                            : 'text-[#5F6268] dark:text-[#c2cbd4]'
                        }`}
                      />
                      <span className="truncate">{cat.title}</span>
                    </span>
                    <span
                      className={`text-xs tabular-nums shrink-0 ${
                        isSelected
                          ? 'text-white/75 dark:text-[#2b313b]/75'
                          : 'text-[#7A7D85] dark:text-[#9da7b3]'
                      }`}
                    >
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                );
              })}

              <div className="my-2 border-t border-[#E4E5E7] dark:border-white/12" />

              <button
                role="tab"
                type="button"
                aria-selected={!isSearching && activeCategory === 'All'}
                onClick={() => handleSelectCategory('All')}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                  !isSearching && activeCategory === 'All'
                    ? 'bg-[#222325] font-semibold text-white dark:bg-white dark:text-[#2b313b]'
                    : 'font-medium text-[#5F6268] hover:bg-[#F3F4F6] hover:text-[#18191B] dark:text-[#d0d7df] dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <CategoryThinIcon
                    category="All"
                    className={`h-4 w-4 shrink-0 ${
                      !isSearching && activeCategory === 'All'
                        ? 'text-white dark:text-[#2b313b]'
                        : 'text-[#5F6268] dark:text-[#c2cbd4]'
                    }`}
                  />
                  <span className="truncate">All Tools</span>
                </span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    !isSearching && activeCategory === 'All'
                      ? 'text-white/75 dark:text-[#2b313b]/75'
                      : 'text-[#7A7D85] dark:text-[#9da7b3]'
                  }`}
                >
                  {categoryCounts.All}
                </span>
              </button>
            </nav>
          </div>

          {/* Sidebar Expert Marketplace Card */}
          <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 dark:border-white/13 dark:bg-white/[0.06] dark:backdrop-blur-md">
            <p className="text-sm font-bold text-[#18191B] dark:text-white">
              {MARKETPLACE_CTA_LONG}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F6268] dark:text-[#c2cbd4]">
              Need custom design, web engineering, or complex document work?
              Hire vetted specialists directly on Reliablz Marketplace.
            </p>
            <a
              href={MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary mt-4 w-full !py-2 !text-xs"
            >
              {MARKETPLACE_CTA_SHORT}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </aside>

        {/* Right Main Content: Active Category Tools Grid */}
        <section
          aria-live="polite"
          className="min-w-0 flex-1"
        >
          {/* Active Category / Search Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-[#E4E5E7] pb-4 dark:border-white/13 sm:flex-row sm:items-end">
            <div>
              {isSearching ? (
                <>
                  <h2 className="text-2xl font-bold tracking-tight text-[#18191B] dark:text-white">
                    Search results for &ldquo;{query.trim()}&rdquo;
                  </h2>
                  <p className="mt-1 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
                    Searching across all {TOOLS_CATALOG.length} tools in 5 categories.
                  </p>
                </>
              ) : activeCategoryMeta ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <CategoryThinIcon
                      category={activeCategoryMeta.id}
                      className="h-5 w-5 text-[#5F6268] dark:text-[#c2cbd4]"
                    />
                    <h2 className="text-2xl font-bold tracking-tight text-[#18191B] dark:text-white">
                      {activeCategoryMeta.title}
                    </h2>
                  </div>
                  <p className="mt-1 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
                    {activeCategoryMeta.subtitle}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold tracking-tight text-[#18191B] dark:text-white">
                    All Tools
                  </h2>
                  <p className="mt-1 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
                    Complete suite of {TOOLS_CATALOG.length} private, browser-native utilities.
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[#5F6268] dark:text-[#c2cbd4] tabular-nums whitespace-nowrap">
                {displayedTools.length}{' '}
                {displayedTools.length === 1 ? 'tool' : 'tools'}
              </span>
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-semibold text-[#18191B] underline underline-offset-4 hover:opacity-80 dark:text-white cursor-pointer"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>

          {/* Tool Cards Grid or Empty State */}
          {displayedTools.length === 0 ? (
            <div className="rz-card mt-6 p-10 text-center">
              <p className="text-lg font-semibold text-[#18191B] dark:text-white">
                No tools matched &ldquo;{query}&rdquo;
              </p>
              <p className="mt-2 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
                Try searching for PDF, HEIC, OCR, Background, Barcode, EMI, ZIP, or Currency.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory(TOOL_CATEGORIES[0].id);
                }}
                className="btn-secondary mt-5"
              >
                Reset search
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {displayedTools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="glass-card glass-card-hover group flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <ToolEmblemIcon
                        kind={tool.kind}
                        size="md"
                        className="transition-transform duration-150 group-hover:scale-[1.05]"
                      />
                      <span className="text-xs text-[#5F6268] dark:text-[#c2cbd4] text-right">
                        {tool.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#18191B] dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5F6268] dark:text-[#c2cbd4]">
                      {tool.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E4E5E7] pt-3.5 text-xs font-semibold text-[#18191B] dark:border-white/12 dark:text-white">
                    <span>Open tool</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Mobile Expert Marketplace Banner */}
          <div className="mt-8 rounded-2xl border border-[#E4E5E7] bg-white p-5 dark:border-white/13 dark:bg-white/[0.06] dark:backdrop-blur-md lg:hidden">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-[#18191B] dark:text-white">
                  {MARKETPLACE_CTA_LONG}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5F6268] dark:text-[#c2cbd4]">
                  Hire vetted specialists for custom design, development, or complex workflows on Reliablz Marketplace.
                </p>
              </div>
              <a
                href={MARKETPLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary shrink-0 !px-5 !py-2.5 !text-xs"
              >
                {MARKETPLACE_CTA_SHORT}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Hub FAQ Section */}
      <section aria-labelledby="hub-faq-heading" className="mt-20">
        <div className="max-w-2xl">
          <h2
            id="hub-faq-heading"
            className="text-2xl font-bold tracking-tight text-[#18191B] dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-1.5 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
            Privacy, browser processing, and 15-minute local download caching at a glance.
          </p>
        </div>

        <div className="mt-6 divide-y divide-[#E4E5E7] rounded-2xl border border-[#E4E5E7] bg-white dark:divide-white/12 dark:border-white/13 dark:bg-white/[0.06] dark:backdrop-blur-md">
          {HUB_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.question} className="px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#18191B] dark:text-white sm:text-base cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5F6268] dark:text-[#c2cbd4] transition-transform duration-150 ${
                      expanded ? 'rotate-180 text-[#18191B] dark:text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <p className="mt-3 text-sm leading-relaxed text-[#5F6268] dark:text-[#d0d7df]">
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
