import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { FinalCTA } from '@/components/marketing/FinalCTA';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Explore worker management, attendance tracking, wage and advance ledgers, company billing, receipts, expenses, and reporting in Niyojan.',
};

interface FeatureSection {
  id: string;
  title: string;
  description: string;
  benefits: string[];
  status?: 'Available' | 'Planned';
  mockupTitle: string;
  mockupRows: Array<{ label: string; value: string; tone?: 'blue' | 'green' | 'amber' }>;
}

const FEATURE_SECTIONS: FeatureSection[] = [
  {
    id: 'worker-management',
    title: '1. Worker Management',
    description:
      'Maintain a complete workforce directory with designation profiles, individual daily wage rates, and client billing rates.',
    benefits: [
      'Assign unique worker codes and contact numbers',
      'Set worker-specific daily wage and company billing rates',
      'Activate or deactivate workers without losing historical data',
      'View full earnings and transaction history per worker',
    ],
    status: 'Available',
    mockupTitle: 'Worker Directory',
    mockupRows: [
      { label: 'Rajesh Kumar (Mason)', value: '₹850/day', tone: 'blue' },
      { label: 'Suresh Pal (Supervisor)', value: '₹1,100/day', tone: 'green' },
      { label: 'Deepak Singh (Electrician)', value: '₹950/day', tone: 'blue' },
    ],
  },
  {
    id: 'attendance-tracking',
    title: '2. Attendance Tracking',
    description:
      'Mark daily site attendance quickly with clear status indicators and automatic daily wage calculation.',
    benefits: [
      'Calendar-based daily attendance view',
      'Support for Present (1.0), Half-Day (0.5), and Absent (0.0)',
      'Bulk mark all active workers with one tap',
      'Correction tracking with reason history',
    ],
    status: 'Available',
    mockupTitle: 'Daily Attendance Log',
    mockupRows: [
      { label: 'Present Workers', value: '22 Units', tone: 'green' },
      { label: 'Half-Day Shifts', value: '1 (0.5 Unit)', tone: 'amber' },
      { label: 'Absent', value: '1 Worker', tone: 'blue' },
    ],
  },
  {
    id: 'wage-management',
    title: '3. Wage Management',
    description:
      'Automatically compute earned wages from attendance units and track every rupee paid out.',
    benefits: [
      'Real-time accrued wages based on attendance',
      'Support for full and partial salary payments',
      'Track cash, UPI, and bank transfer references',
      'Always know exact pending wages owed to staff',
    ],
    status: 'Available',
    mockupTitle: 'Worker Wage Summary',
    mockupRows: [
      { label: 'Total Wages Earned', value: '₹12,750.00', tone: 'blue' },
      { label: 'Salary Paid', value: '₹8,500.00', tone: 'green' },
      { label: 'Pending Wages', value: '₹4,250.00', tone: 'amber' },
    ],
  },
  {
    id: 'advance-management',
    title: '4. Advance Management',
    description:
      'Record cash or digital advances given to workers and carry forward balances transparently.',
    benefits: [
      'Separate advance payouts from regular salary',
      'Automatic deduction against earned wages',
      'Carry forward excess advance balances cleanly',
      'Filter ledger history by advances or salary',
    ],
    status: 'Available',
    mockupTitle: 'Advance Ledger',
    mockupRows: [
      { label: 'Amit Sharma • Advance', value: '₹1,000.00', tone: 'amber' },
      { label: 'Adjustment Applied', value: '-₹550.00', tone: 'blue' },
      { label: 'Remaining Advance Balance', value: '₹450.00', tone: 'green' },
    ],
  },
  {
    id: 'company-billing',
    title: '5. Company Billing',
    description:
      'Generate structured client billing invoices directly from recorded attendance and company daily rates.',
    benefits: [
      'Select any date range to calculate billable units',
      'Apply worker-specific company billing rates',
      'Review draft invoices before finalizing',
      'Track invoice status: Draft, Finalized, Partially Paid, Paid',
    ],
    status: 'Available',
    mockupTitle: 'Billing Period #INV-101',
    mockupRows: [
      { label: 'Period Coverage', value: '01 Dec – 15 Dec', tone: 'blue' },
      { label: 'Total Invoiced', value: '₹42,000.00', tone: 'blue' },
      { label: 'Status', value: 'Finalized', tone: 'amber' },
    ],
  },
  {
    id: 'company-receipts',
    title: '6. Company Receipts',
    description:
      'Log installment payments received from clients, apply commission percentages, and allocate funds to invoices.',
    benefits: [
      'Record bank transfers, NEFT, UPI, or cash receipts',
      'Optional company commission (%) auto-deduction',
      'Allocate receipts across one or more invoices',
      'Generate shareable PDF payment receipts',
    ],
    status: 'Available',
    mockupTitle: 'Company Receipt Breakdown',
    mockupRows: [
      { label: 'Gross Amount', value: '₹30,000.00', tone: 'blue' },
      { label: 'Commission (5%)', value: '-₹1,500.00', tone: 'amber' },
      { label: 'Net Received', value: '₹28,500.00', tone: 'green' },
    ],
  },
  {
    id: 'expense-tracking',
    title: '7. Expense Tracking',
    description:
      'Keep operational, material, transport, and site expenses organized by category and payment method.',
    benefits: [
      'Built-in and custom expense categories',
      'Track paid status and payment mode',
      'View category-wise spending breakdowns',
      'Include expenses in profit & cash-flow reports',
    ],
    status: 'Available',
    mockupTitle: 'Site Expenses',
    mockupRows: [
      { label: 'Site Materials', value: '₹4,200.00', tone: 'blue' },
      { label: 'Transport & Fuel', value: '₹1,850.00', tone: 'amber' },
      { label: 'Refreshments', value: '₹650.00', tone: 'green' },
    ],
  },
  {
    id: 'project-management',
    title: '8. Project and Site Management',
    description:
      'Organize workers across multiple work sites and compare labour cost, expenses, and client billing per project.',
    benefits: [
      'Group workers under Site A, Site B, or Site C',
      'Track site-level attendance and labour cost',
      'Compare expenses against site billing',
      'Previewed interactively in the web demo',
    ],
    status: 'Planned',
    mockupTitle: 'Multi-Site Overview',
    mockupRows: [
      { label: 'Site A • Apex Infra', value: '₹42,000 Billed', tone: 'blue' },
      { label: 'Site B • Horizon Builders', value: '₹38,500 Billed', tone: 'green' },
      { label: 'Site C • Vertex', value: '₹24,000 Billed', tone: 'amber' },
    ],
  },
  {
    id: 'financial-dashboard',
    title: '9. Financial Dashboard',
    description:
      'Get a single-screen overview of accrual revenue, cash position, pending wages, and company receivables.',
    benefits: [
      'Clearly separate receivables from realized profit',
      'Monitor net cash position in real time',
      'Inspect monthly billing vs payment trends',
      'Drill down directly into unpaid bills or due wages',
    ],
    status: 'Available',
    mockupTitle: 'Financial Health',
    mockupRows: [
      { label: 'Cash Position', value: '₹36,500.00', tone: 'green' },
      { label: 'Company Receivables', value: '₹54,500.00', tone: 'amber' },
      { label: 'Operating Profit', value: '₹79,050.00', tone: 'blue' },
    ],
  },
  {
    id: 'reports-exports',
    title: '10. Reports and Exports',
    description:
      'Export clean PDF statements for workers and clients, plus a 10-sheet Excel workbook for full backups.',
    benefits: [
      'Worker Salary Statements & Payment Receipts (PDF)',
      'Company Billing Statements & Expense Reports (PDF)',
      '10-sheet structured Excel master export (.xlsx)',
      'Share directly from mobile via WhatsApp or email',
    ],
    status: 'Available',
    mockupTitle: 'Export Center',
    mockupRows: [
      { label: 'Executive Summary', value: 'PDF Ready', tone: 'blue' },
      { label: 'Worker Statement', value: 'PDF Ready', tone: 'green' },
      { label: 'Master Workbook', value: '10 Sheets .xlsx', tone: 'blue' },
    ],
  },
  {
    id: 'offline-attendance',
    title: '11. Offline Attendance',
    description:
      'Mark attendance on remote sites without internet access using local SQLite storage and automatic sync.',
    benefits: [
      'Store marked attendance locally when offline',
      'Automatic background sync when online',
      'Manual sync trigger with clear counts',
      'Conflict detection for duplicate entries',
    ],
    status: 'Available',
    mockupTitle: 'Sync Queue Status',
    mockupRows: [
      { label: 'Local SQLite Cache', value: 'Active', tone: 'green' },
      { label: 'Pending Sync Items', value: '0 Queued', tone: 'blue' },
      { label: 'Conflicts', value: 'None', tone: 'green' },
    ],
  },
  {
    id: 'historical-import',
    title: '12. Historical Data Import',
    description:
      'Import existing worker lists, designations, attendance snapshots, and expenses from structured Excel files.',
    benefits: [
      'Guided column & sheet format instructions',
      'Preview detected worksheets before importing',
      'Matches the exact Niyojan Excel export format',
      'Validate duplicate worker codes automatically',
    ],
    status: 'Available',
    mockupTitle: 'Excel Import Preview',
    mockupRows: [
      { label: 'Designations Sheet', value: '4 Rows Valid', tone: 'green' },
      { label: 'Worker Details Sheet', value: '15 Rows Valid', tone: 'green' },
      { label: 'Attendance Sheet', value: '120 Rows Valid', tone: 'blue' },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="bg-surface-bg pt-28 pb-16 sm:pt-32 sm:pb-24">
        <PageContainer>
          <SectionHeading
            eyebrow="Complete Feature Overview"
            title="Every tool needed to run workforce operations."
            description="Explore each module in Niyojan — from daily attendance and wage ledgers to client billing, offline sync, and reporting."
          />

          <div className="mt-14 space-y-12">
            {FEATURE_SECTIONS.map((sec, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={sec.id}
                  id={sec.id}
                  className="grid items-center gap-8 rounded-3xl border border-border bg-white p-6 shadow-card sm:p-8 lg:grid-cols-12"
                >
                  <div className={`space-y-4 lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge variant={sec.status === 'Planned' ? 'warning' : 'success'}>
                        {sec.status === 'Planned' ? 'Planned Feature' : 'Available'}
                      </Badge>
                    </div>
                    <h2 className="text-xl font-bold text-navy sm:text-2xl">{sec.title}</h2>
                    <p className="text-sm leading-relaxed text-secondary-text sm:text-base">
                      {sec.description}
                    </p>
                    <ul className="grid gap-2 pt-1 sm:grid-cols-2">
                      {sec.benefits.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2 text-xs font-medium text-main-text sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
                    <Card className="bg-surface-bg p-5">
                      <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-navy">
                          {sec.mockupTitle}
                        </span>
                        <span className="text-[11px] font-medium text-secondary-text">
                          Niyojan UI
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {sec.mockupRows.map((row) => (
                          <div
                            key={row.label}
                            className="flex items-center justify-between rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs"
                          >
                            <span className="font-medium text-main-text">{row.label}</span>
                            <span
                              className={
                                row.tone === 'green'
                                  ? 'font-bold text-success'
                                  : row.tone === 'amber'
                                  ? 'font-bold text-warning'
                                  : 'font-bold text-primary'
                              }
                            >
                              {row.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/demo/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-white shadow-sm hover:bg-[#1D4ED8]"
            >
              Try Everything in the Interactive Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </PageContainer>
      </section>

      <FinalCTA />
    </>
  );
}
