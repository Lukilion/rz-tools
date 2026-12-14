import type { Metadata } from 'next';
import { HomeHub } from '@/components/HomeHub';
import { HUB_FAQS } from '@/data/toolsCatalog';
import { JsonLd } from '@/components/JsonLd';
import { SITE_URL } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Reliablzz Tools — Free Browser Image, PDF & Freelance Suite',
  description:
    'Convert JPG, PNG, WebP, GIF, SVG & PDFs locally in your browser. Zero uploads, 3 free daily sessions, plus 8 always-free utilities.',
  alternates: {
    canonical: SITE_URL,
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HUB_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <HomeHub />
    </>
  );
}
