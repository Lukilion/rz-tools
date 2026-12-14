import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { buildCanonical } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Contact Reliablzz Tools — Support & Tool Requests',
  description:
    'Get in touch with the Reliablzz Tools team for Pro billing support, technical feedback, or new browser tool requests.',
  alternates: {
    canonical: buildCanonical('/contact'),
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <p className="font-editorial text-xl italic text-[#e1e4e6]">Support &amp; Feedback</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Contact Reliablzz Tools
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#e1e4e6]">
        Questions about Pro plans, custom formats, or the Reliablzz freelance
        marketplace? Drop us a note below.
      </p>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
