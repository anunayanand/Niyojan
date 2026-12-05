import type { Metadata } from 'next';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { FAQAccordion, type FAQItem } from '@/components/marketing/FAQAccordion';
import { FinalCTA } from '@/components/marketing/FinalCTA';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Frequently asked questions about Niyojan workforce management, attendance tracking, wage calculations, offline sync, and Android app installation.',
};

const ALL_FAQS: FAQItem[] = [
  {
    question: 'What is Niyojan?',
    answer:
      'Niyojan is a workforce and financial management application designed for contractors and business administrators to manage workers, daily attendance, wages, advances, company billing, receipts, expenses, and financial reports from one place.',
  },
  {
    question: 'Who is Niyojan for?',
    answer:
      'Niyojan is built for labour contractors, site supervisors, and small-to-medium workforce business administrators who supply workers to client sites and need clear tracking of daily wages and company billing.',
  },
  {
    question: 'How does attendance tracking work?',
    answer:
      'Administrators can select any date and mark workers as Present (1.0 day), Half-Day (0.5 day), or Absent (0.0 day), or bulk-mark all active workers at once. Overtime support is planned as an upcoming enhancement.',
  },
  {
    question: 'Can attendance be recorded offline?',
    answer:
      'Yes. Attendance entries recorded while offline are saved locally in SQLite and automatically queued for synchronization when internet connectivity returns. Financial transactions remain server-authoritative.',
  },
  {
    question: 'How are worker wages calculated?',
    answer:
      'Each worker has a configured daily wage. Total earned wages are calculated from their payable attendance units (1.0 for Present, 0.5 for Half-Day). Remaining wages equal total earned wages minus salary payouts and advances.',
  },
  {
    question: 'Can workers receive partial payments?',
    answer:
      'Yes. You can record partial salary payments of any valid amount via Cash, UPI, or Bank Transfer, and Niyojan automatically updates the remaining payable wage balance.',
  },
  {
    question: 'How are advances tracked?',
    answer:
      'Advances are recorded as separate worker transactions and tracked in each worker’s ledger. Any advance paid reduces pending wage payouts or carries forward as an advance balance if it exceeds earned wages.',
  },
  {
    question: 'Can company payments be received in installments?',
    answer:
      'Yes. Client billing invoices can be settled across multiple installment receipts, with optional company commission (%) deduction and allocation across specific billing periods.',
  },
  {
    question: 'Can expenses be tracked?',
    answer:
      'Yes. Operational and site expenses can be logged with title, category, amount, date, payment method, and paid status, and they feed directly into operating profit and cash-flow summaries.',
  },
  {
    question: 'Can reports be exported?',
    answer:
      'Yes. You can generate formatted PDF statements (Worker Salary Statements, Payment Receipts, Company Billing Statements, Attendance Reports, Expense Reports, and Financial Summaries) as well as a 10-sheet Excel (.xlsx) master workbook.',
  },
  {
    question: 'How does project management work?',
    answer:
      'Multi-site project grouping (assigning workers, labour costs, expenses, and billing per site such as Site A, Site B, and Site C) is currently a planned feature and can be previewed interactively in the web demo.',
  },
  {
    question: 'How is the app protected?',
    answer:
      'The mobile app uses administrator authentication paired with a local four-digit security PIN (with progressive delay on failed attempts) and optional device biometric unlock.',
  },
  {
    question: 'How can I download the Android application?',
    answer:
      'Visit the Download page on this website to download the Niyojan Android APK directly when a release URL is configured.',
  },
];

export default function FAQPage() {
  return (
    <>
      <section className="bg-surface-bg pt-28 pb-16 sm:pt-32 sm:pb-24">
        <PageContainer>
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Clear answers about how Niyojan handles workers, attendance, wages, offline sync, and security."
          />

          <div className="mx-auto mt-10 max-w-3xl">
            <FAQAccordion items={ALL_FAQS} />
          </div>
        </PageContainer>
      </section>

      <FinalCTA />
    </>
  );
}
