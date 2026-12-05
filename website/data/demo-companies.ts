import type { DemoCompanyBilling, DemoCompanyReceipt } from '@/types/company';

export const INITIAL_DEMO_BILLINGS: DemoCompanyBilling[] = [
  {
    id: 'bill-1',
    companyName: 'Apex Infra Ltd.',
    projectId: 'site-a',
    billingNumber: 'INV-2026-101',
    billingAmount: 42000,
    billingDate: '2026-12-01',
    notes: 'Site A November cycle billing',
  },
  {
    id: 'bill-2',
    companyName: 'Horizon Builders',
    projectId: 'site-b',
    billingNumber: 'INV-2026-102',
    billingAmount: 38500,
    billingDate: '2026-12-02',
    notes: 'Site B electrical & supervision billing',
  },
  {
    id: 'bill-3',
    companyName: 'Vertex Warehousing',
    projectId: 'site-c',
    billingNumber: 'INV-2026-103',
    billingAmount: 24000,
    billingDate: '2026-12-04',
    notes: 'Site C carpentry milestone billing',
  },
];

export const INITIAL_DEMO_RECEIPTS: DemoCompanyReceipt[] = [
  {
    id: 'rcpt-1',
    billingId: 'bill-1',
    amount: 30000,
    date: '2026-12-03',
    method: 'Bank Transfer',
    reference: 'NEFT-884210',
    notes: '1st installment received',
  },
  {
    id: 'rcpt-2',
    billingId: 'bill-2',
    amount: 20000,
    date: '2026-12-04',
    method: 'UPI',
    reference: 'UPI-441092',
    notes: 'Part payment for Site B',
  },
];
