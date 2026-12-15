import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Contact Reliablz Tools — Support & Tool Requests',
  description:
    'Get in touch with the Reliablz Tools team for technical feedback, format support, or new browser tool requests.',
  alternates: {
    canonical: buildCanonical('/contact'),
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6268] dark:text-[#95979D]">
        Support &amp; Feedback
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18191B] dark:text-white sm:text-4xl">
        Contact Reliablz Tools
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#2E3035] dark:text-[#E5E7EB]">
        Have a suggestion for a new browser utility, format support, or the Reliablz
        freelance marketplace? Drop us a note below.
      </p>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
