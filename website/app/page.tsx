import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Hero } from '@/components/marketing/Hero';
import { ProductShowcase } from '@/components/marketing/ProductShowcase';
import { WorkforceSection } from '@/components/marketing/WorkforceSection';
import { FinanceSection } from '@/components/marketing/FinanceSection';
import { ProjectsSection } from '@/components/marketing/ProjectsSection';
import { ReportsSection } from '@/components/marketing/ReportsSection';
import { FAQAccordion, type FAQItem } from '@/components/marketing/FAQAccordion';
import { FinalCTA } from '@/components/marketing/FinalCTA';
import { PageContainer } from '@/components/layout/PageContainer';

const HOMEPAGE_FAQS: FAQItem[] = [
  {
    question: 'Does Niyojan work offline at remote construction or project sites?',
    answer:
      'Yes. Daily attendance and site records work locally on your Android device even with zero network signal, and sync automatically once connectivity returns.',
  },
  {
    question: 'How does Niyojan calculate worker wages and advances?',
    answer:
      'Every Present (1.0), Half-Day (0.5), or Absent (0) mark multiplies against the worker daily rate, while salary payouts and mid-week advances deduct cleanly from the net balance.',
  },
  {
    question: 'Can I manage multiple sites and separate client billing?',
    answer:
      'Yes. Assign workers, expenses, and company invoices to individual project sites while viewing a unified financial summary across your entire business.',
  },
  {
    question: 'Is the interactive web demo connected to live accounts?',
    answer:
      'No. The interactive demo runs 100% inside your browser using local sample data so you can test every workflow safely and reset anytime.',
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProductShowcase />
      <WorkforceSection />
      <FinanceSection />
      <ProjectsSection />
      <ReportsSection />

      {/* Editorial FAQ Section */}
      <section className="bg-white py-20 sm:py-24">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-primary">
                Questions &amp; Answers
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                Clear answers before you start.
              </h2>
              <p className="mt-3 text-base text-secondary-text">
                Everything contractors ask about offline attendance, wage calculations, and
                multi-site billing.
              </p>
              <Link
                href="/faq/"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <span>View all FAQs</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <FAQAccordion items={HOMEPAGE_FAQS} />
            </div>
          </div>
        </PageContainer>
      </section>

      <FinalCTA />
    </>
  );
}
