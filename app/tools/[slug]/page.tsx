import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import {
  TOOLS_CATALOG,
  getRelatedTools,
  getToolBySlug,
  slugifyCategory,
} from '@/data/toolsCatalog';
import { ToolRenderer } from '@/components/tools/ToolRenderer';
import { ToolEmblemIcon } from '@/components/icons/ToolIcons';
import { JsonLd } from '@/components/JsonLd';
import {
  AGENCY_URL,
  BRAND_NAME,
  MARKETPLACE_CTA_LONG,
  MARKETPLACE_CTA_SHORT,
  MARKETPLACE_URL,
  OG_IMAGE_URL,
  SITE_URL,
  buildCanonical,
} from '@/lib/siteConfig';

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
      title: 'Tool Not Found | Reliablz Tools',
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
      locale: 'en_US',
      url: canonical,
      siteName: BRAND_NAME,
      title: tool.seoTitle,
      description: tool.seoDescription,
      images: [
        {
          url: OG_IMAGE_URL,
          secureUrl: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${tool.name} — Free Browser Tool by Reliablz`,
          type: 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seoTitle,
      description: tool.seoDescription,
      images: [
        {
          url: OG_IMAGE_URL,
          alt: `${tool.name} — Reliablz Tools`,
        },
      ],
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
  const categorySlug = slugifyCategory(tool.category);
  const related = getRelatedTools(tool, 4);

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    url: canonical,
    image: OG_IMAGE_URL,
    description: tool.seoDescription,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Reliablz',
      url: `${AGENCY_URL}/`,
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
        name: 'Reliablz Tools',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: tool.category,
        item: `${SITE_URL}/#${categorySlug}`,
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
          className="no-print flex flex-wrap items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#c2cbd4]"
        >
          <Link href="/" className="hover:text-[#18191B] dark:hover:text-white transition-colors">
            Tools Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/#${categorySlug}`}
            className="hover:text-[#18191B] dark:hover:text-white transition-colors"
          >
            {tool.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[#18191B] dark:text-white">{tool.shortTitle}</span>
        </nav>

        {/* Tool Header */}
        <header className="no-print mt-5 max-w-3xl">
          <div className="flex items-start gap-4">
            <ToolEmblemIcon kind={tool.kind} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6268] dark:text-[#c2cbd4]">
                <span>{tool.category}</span>
                <span aria-hidden="true">·</span>
                <span>Free &amp; Unlimited</span>
                <span aria-hidden="true">·</span>
                <span>Zero Server Uploads</span>
              </div>
              <h1 className="mt-1.5 text-balance text-3xl font-extrabold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
                {tool.name}
              </h1>
            </div>
          </div>
          <p className="mt-3 text-base leading-relaxed text-[#5F6268] dark:text-[#d0d7df]">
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
            className="text-xl font-semibold tracking-tight text-[#18191B] dark:text-white"
          >
            How to Use {tool.shortTitle}
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {tool.steps.map((step, idx) => (
              <li
                key={step}
                className="glass-card p-5"
              >
                <span className="font-mono text-xl font-bold text-[#18191B] dark:text-white/90 tabular-nums">
                  0{idx + 1}.
                </span>
                <p className="mt-2.5 text-sm leading-relaxed text-[#2E3035] dark:text-[#E4E5E7]">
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
            className="text-xl font-semibold tracking-tight text-[#18191B] dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-3">
            {tool.faqs.map((faq) => (
              <details
                key={faq.question}
                className="glass-card group px-5 py-4"
              >
                <summary className="cursor-pointer list-none font-medium text-[#18191B] dark:text-white">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#5F6268] dark:text-[#E4E5E7]">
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
              className="text-xl font-semibold tracking-tight text-[#18191B] dark:text-white"
            >
              Related Tools
            </h2>
            <Link
              href="/"
              className="text-xs font-medium text-[#2E3035] hover:text-[#18191B] hover:underline underline-offset-4 dark:text-[#E4E5E7] dark:hover:text-white"
            >
              Browse all {TOOLS_CATALOG.length} tools
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className="glass-card glass-card-hover group flex items-center justify-between gap-4 p-4"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <ToolEmblemIcon kind={item.kind} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18191B] dark:text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#5F6268] dark:text-[#95979D]">
                      {item.tagline}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#5F6268] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18191B] dark:text-[#95979D] dark:group-hover:text-white"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* Expert Marketplace Banner */}
        <section className="no-print mt-12 rounded-2xl border border-[#E4E5E7] bg-white p-6 dark:border-white/13 dark:bg-white/[0.06] dark:backdrop-blur-md">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-[#18191B] dark:text-white">
                {MARKETPLACE_CTA_LONG}
              </h2>
              <p className="mt-1 text-sm text-[#5F6268] dark:text-[#c2cbd4]">
                Need bespoke editing, engineering, or hands-on support? Hire vetted freelancers on Reliablz Marketplace.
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
        </section>
      </div>
    </>
  );
}
