'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import {
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  slugifyCategory,
  type ToolCategory,
} from '@/data/toolsCatalog';
import { CategoryThinIcon, ToolEmblemIcon } from '@/components/icons/ToolIcons';
import { useTheme } from '@/context/ThemeContext';
import {
  BRAND_LOGO_SRC,
  BRAND_NAME,
  MARKETPLACE_CTA_LONG,
  MARKETPLACE_CTA_SHORT,
  MARKETPLACE_URL,
} from '@/lib/siteConfig';

const CATEGORY_TOOL_GROUPS = TOOL_CATEGORIES.map((category) => ({
  ...category,
  slug: slugifyCategory(category.id),
  tools: TOOLS_CATALOG.filter((tool) => tool.category === category.id),
}));

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [openDropdown, setOpenDropdown] = useState<ToolCategory | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<ToolCategory | null>(
    TOOL_CATEGORIES[0].id
  );
  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 140);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      clearCloseTimer();
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E4E5E7] bg-white/94 backdrop-blur-xl dark:border-white/12 dark:bg-[#353c47]/88">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Official Reliablz circular mark + wordmark */}
        <Link
          href="/"
          onClick={() => {
            setOpenDropdown(null);
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#18191B] dark:text-white focus-visible:rounded-lg"
        >
          <img
            src={BRAND_LOGO_SRC}
            alt="Reliablz official logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-contain"
            referrerPolicy="no-referrer"
          />
          <span className="font-[family-name:var(--font-jakarta)] text-base font-bold tracking-tight text-[#18191B] dark:text-white">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Zone 2: 5 Category Dropdown Menus (each containing all corresponding tools) */}
        <nav
          ref={navRef}
          aria-label="Tool categories navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {CATEGORY_TOOL_GROUPS.map((group, idx) => {
            const isOpen = openDropdown === group.id;
            const isTwoColumn = group.tools.length > 7;
            const alignRight = idx >= 3;
            const hasActiveTool = group.tools.some(
              (tool) => pathname === `/tools/${tool.slug}`
            );

            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => {
                  clearCloseTimer();
                  setOpenDropdown(group.id);
                }}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === group.id ? null : group.id))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isOpen || hasActiveTool
                      ? 'bg-[#F1F2F4] text-[#18191B] dark:bg-white/12 dark:text-white'
                      : 'text-[#5F6268] hover:bg-[#F5F6F8] hover:text-[#18191B] dark:text-[#d0d7df] dark:hover:bg-white/8 dark:hover:text-white'
                  }`}
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen
                        ? 'rotate-180 text-[#18191B] dark:text-white'
                        : 'text-[#7A7D85] dark:text-[#9da7b3]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${group.title} tools`}
                    onMouseEnter={clearCloseTimer}
                    onMouseLeave={scheduleClose}
                    className={`absolute top-full pt-2.5 z-50 ${
                      alignRight ? 'right-0' : 'left-0'
                    }`}
                  >
                    <div
                      className={`rounded-2xl border border-[#E4E5E7] bg-white shadow-xl shadow-black/10 dark:border-white/15 dark:bg-[#2b313b]/98 dark:backdrop-blur-xl dark:shadow-2xl dark:shadow-black/45 overflow-hidden ${
                        isTwoColumn ? 'w-[560px]' : 'w-[320px]'
                      }`}
                    >
                      {/* Dropdown Header */}
                      <div className="flex items-center justify-between border-b border-[#E4E5E7] bg-[#F7F7F7] px-4 py-3 dark:border-white/12 dark:bg-white/[0.04]">
                        <div className="flex items-center gap-2">
                          <CategoryThinIcon
                            category={group.id}
                            className="h-4 w-4 text-[#5F6268] dark:text-[#c2cbd4]"
                          />
                          <span className="text-xs font-semibold text-[#18191B] dark:text-white">
                            {group.title}
                          </span>
                          <span className="text-xs text-[#7A7D85] dark:text-[#9da7b3] tabular-nums">
                            · {group.tools.length} tools
                          </span>
                        </div>
                        <Link
                          href={`/#${group.slug}`}
                          onClick={() => setOpenDropdown(null)}
                          className="text-xs text-[#5F6268] hover:text-[#18191B] dark:text-[#c2cbd4] dark:hover:text-white transition-colors"
                        >
                          View all
                        </Link>
                      </div>

                      {/* Tool Links Grid */}
                      <div
                        className={`grid gap-1 p-2.5 max-h-[68vh] overflow-y-auto ${
                          isTwoColumn ? 'grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        {group.tools.map((tool) => {
                          const isCurrent = pathname === `/tools/${tool.slug}`;
                          return (
                            <Link
                              key={tool.slug}
                              role="menuitem"
                              href={`/tools/${tool.slug}`}
                              onClick={() => setOpenDropdown(null)}
                              className={`group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#F1F2F4] text-[#18191B] dark:bg-white/12 dark:text-white'
                                  : 'hover:bg-[#F5F6F8] dark:hover:bg-white/[0.08]'
                              }`}
                            >
                              <ToolEmblemIcon
                                kind={tool.kind}
                                size="sm"
                                className="transition-transform duration-150 group-hover:scale-105"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#18191B] dark:text-white">
                                  {tool.shortTitle}
                                </p>
                                <p className="truncate text-[11px] text-[#5F6268] dark:text-[#c2cbd4]">
                                  {tool.badge}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      {/* Dropdown Expert CTA Footer */}
                      <div className="flex items-center justify-between border-t border-[#E4E5E7] bg-[#F7F7F7] px-4 py-2.5 dark:border-white/12 dark:bg-black/20">
                        <span className="text-[11px] text-[#5F6268] dark:text-[#c2cbd4]">
                          {MARKETPLACE_CTA_LONG}
                        </span>
                        <a
                          href={MARKETPLACE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#18191B] hover:underline underline-offset-4 dark:text-white"
                        >
                          {MARKETPLACE_CTA_SHORT}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Expert Marketplace CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E5E7] bg-[#F7F7F7] text-[#18191B] transition-colors hover:bg-[#EFEFF2] dark:border-white/16 dark:bg-white/[0.08] dark:text-white dark:hover:bg-white/15 cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={`${MARKETPLACE_CTA_LONG} Hire vetted specialists at marketplace.reliablzz.com`}
            className="btn-primary !px-4 !py-2 !text-xs whitespace-nowrap"
          >
            {MARKETPLACE_CTA_SHORT}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E5E7] bg-[#F7F7F7] text-[#18191B] dark:border-white/16 dark:bg-white/[0.08] dark:text-white cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary !px-3 !py-1.5 !text-xs whitespace-nowrap"
          >
            {MARKETPLACE_CTA_SHORT}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E5E7] bg-[#F7F7F7] text-[#18191B] dark:border-white/16 dark:bg-white/[0.08] dark:text-white cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with Expandable Category Accordions */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[82vh] overflow-y-auto border-t border-[#E4E5E7] bg-[#F7F7F7] px-4 py-4 dark:border-white/12 dark:bg-[#2f3641] lg:hidden"
        >
          <div className="space-y-2">
            {CATEGORY_TOOL_GROUPS.map((group) => {
              const expanded = mobileExpanded === group.id;
              return (
                <div
                  key={group.id}
                  className="rounded-xl border border-[#E4E5E7] bg-white dark:border-white/13 dark:bg-white/[0.06] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setMobileExpanded((prev) =>
                        prev === group.id ? null : group.id
                      )
                    }
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left text-sm font-semibold text-[#18191B] dark:text-white cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <CategoryThinIcon
                        category={group.id}
                        className="h-4 w-4 text-[#5F6268] dark:text-[#c2cbd4]"
                      />
                      <span>{group.title}</span>
                      <span className="text-xs font-normal text-[#7A7D85] dark:text-[#9da7b3] tabular-nums">
                        ({group.tools.length})
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#5F6268] dark:text-[#c2cbd4] transition-transform duration-150 ${
                        expanded ? 'rotate-180 text-[#18191B] dark:text-white' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {expanded && (
                    <div className="grid grid-cols-1 gap-1 border-t border-[#E4E5E7] bg-[#F9F9FB] p-2 dark:border-white/12 dark:bg-black/20 sm:grid-cols-2">
                      {group.tools.map((tool) => (
                        <Link
                          key={tool.slug}
                          href={`/tools/${tool.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[#2E3035] hover:bg-[#EFEFF2] hover:text-[#18191B] dark:text-[#e1e4e6] dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <ToolEmblemIcon kind={tool.kind} size="sm" />
                          <span className="truncate font-medium">
                            {tool.shortTitle}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-[#E4E5E7] bg-white p-4 dark:border-white/13 dark:bg-white/[0.06]">
            <p className="text-xs font-semibold text-[#18191B] dark:text-white">
              {MARKETPLACE_CTA_LONG}
            </p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#c2cbd4]">
              Hire vetted freelancers for custom design, development, or complex workflows.
            </p>
            <a
              href={MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-3 w-full !py-2.5 !text-xs"
            >
              {MARKETPLACE_CTA_SHORT} Visit Marketplace
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
