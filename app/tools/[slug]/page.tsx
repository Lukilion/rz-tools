import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  TOOLS_CATALOG,
  getRelatedTools,
  getToolBySlug,
} from '@/data/toolsCatalog';
import { ToolRenderer } from '@/components/tools/ToolRenderer';
import { JsonLd } from '@/components/JsonLd';
import { BRAND_NAME, SITE_URL, buildCanonical } from '@/lib/siteConfig';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return TOOLS_CATALOG.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return {
      title: 'Tool Not Found | Reliablzz Tools',
    };
  }

  const canonical = buildCanonical(`/tools/${tool.slug}`);
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: BRAND_NAME,
      title: tool.seoTitle,
      description: tool.seoDescription,
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seoTitle,
      description: tool.seoDescription,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    notFound();
  }

  const canonical = buildCanonical(`/tools/${tool.slug}`);
  const related = getRelatedTools(tool, 4);

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    url: canonical,
    description: tool.seoDescription,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Reliablzz',
      url: 'https://reliablzz.com',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Reliablzz Tools',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: tool.category,
        item: `${SITE_URL}/#${tool.category.toLowerCase().replace(/\s+/g, '-')}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tool.name,
        item: canonical,
      },
    ],
  };

  return (
    <>
      <JsonLd data={[softwareSchema, faqSchema, breadcrumbSchema]} />

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="no-print flex flex-wrap items-center gap-1.5 text-xs text-[#9da7b3]"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Tools Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/#${tool.category.toLowerCase().replace(/\s+/g, '-')}`}
            className="hover:text-white transition-colors"
          >
            {tool.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-white">{tool.shortTitle}</span>
        </nav>

        {/* Tool Header */}
        <header className="no-print mt-5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9da7b3]">
            <span>{tool.category}</span>
            <span aria-hidden="true">·</span>
            <span>
              {tool.quotaTier === 'always_free'
                ? 'Always Free (Unlimited)'
                : '3 Free Sessions / Day · Unlimited Pro'}
            </span>
          </div>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {tool.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#e1e4e6]">
            {tool.tagline}
          </p>
        </header>

        {/* Interactive Tool Workspace */}
        <section
          aria-label={`${tool.name} interactive workspace`}
          className="glass-card mt-8 p-5 sm:p-7"
        >
          <ToolRenderer kind={tool.kind} />
        </section>

        {/* How to Use Steps */}
        <section
          aria-labelledby="how-to-use-heading"
          className="no-print mt-14"
        >
          <h2
            id="how-to-use-heading"
            className="text-xl font-semibold tracking-tight text-white"
          >
            How to Use {tool.shortTitle}
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tool.steps.map((step, idx) => (
              <li
                key={step}
                className="glass-card p-5"
              >
                <span className="font-editorial text-2xl font-semibold text-white/90 tabular-nums">
                  0{idx + 1}.
                </span>
                <p className="mt-2.5 text-sm leading-relaxed text-[#e1e4e6]">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Tool-Specific FAQs */}
        <section aria-labelledby="tool-faq-heading" className="no-print mt-14">
          <h2
            id="tool-faq-heading"
            className="text-xl font-semibold tracking-tight text-white"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-3">
            {tool.faqs.map((faq) => (
              <details
                key={faq.question}
                className="glass-card group px-5 py-4"
              >
                <summary className="cursor-pointer list-none font-medium text-white">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#e1e4e6]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Tools Internal Linking */}
        <section
          aria-labelledby="related-tools-heading"
          className="no-print mt-14"
        >
          <div className="flex items-center justify-between">
            <h2
              id="related-tools-heading"
              className="text-xl font-semibold tracking-tight text-white"
            >
              Related Tools
            </h2>
            <Link
              href="/"
              className="text-xs font-medium text-[#e1e4e6] hover:text-white hover:underline underline-offset-4"
            >
              Browse all 21 tools
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className="glass-card glass-card-hover group flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {item.name}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#9da7b3]">
                    {item.tagline}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#9da7b3] transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
