import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Users, Calculator, ArrowRight } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { Card } from '@/components/ui/Card';
import { FinalCTA } from '@/components/marketing/FinalCTA';

export const metadata: Metadata = {
  title: 'About Niyojan',
  description:
    'Learn how Niyojan helps administrators manage workers, attendance, payments, billing, and operational expenses.',
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-surface-bg pt-28 pb-16 sm:pt-32 sm:pb-24">
        <PageContainer>
          <SectionHeading
            eyebrow="About Niyojan"
            title="Built to simplify workforce and financial administration."
            description="Niyojan is designed to make workforce and financial management easier for administrators who manage workers, projects, payments and expenses."
          />

          <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-3">
            <Card className="p-6">
              <Users className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-base font-bold text-navy">Clear Worker Records</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                Maintain worker profiles, designations, daily wage rates, and full payment
                histories in one structured ledger.
              </p>
            </Card>
            <Card className="p-6">
              <Calculator className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-base font-bold text-navy">Accurate Accounting</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                Track accrued wages, advances, company billing, installment receipts, and site
                expenses without spreadsheet errors.
              </p>
            </Card>
            <Card className="p-6">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-base font-bold text-navy">Controlled Access</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                Designed for single-administrator clarity with local 4-digit PIN app lock and
                offline attendance capture.
              </p>
            </Card>
          </div>

          <div className="mx-auto mt-12 max-w-3xl space-y-6">
            <Card id="privacy" className="p-6 sm:p-8 scroll-mt-24">
              <h2 className="text-lg font-bold text-navy">Privacy Policy</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                This static website and interactive browser demo run entirely locally in your
                browser using sample data. No personal or financial data entered into the
                interactive demo is transmitted to or stored on any server.
              </p>
            </Card>

            <Card id="terms" className="p-6 sm:p-8 scroll-mt-24">
              <h2 className="text-lg font-bold text-navy">Terms of Use</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                Sample figures shown on the marketing pages and in the interactive demo are
                illustrative only. Administrators using the Niyojan mobile application are
                responsible for verifying their own payroll, billing, and tax compliance records.
              </p>
              <div className="mt-4">
                <Link
                  href="/demo/"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Try the Interactive Demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          </div>
        </PageContainer>
      </section>

      <FinalCTA />
    </>
  );
}
