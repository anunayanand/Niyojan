import type { DemoWorkerTransaction } from '@/types/finance';

export const INITIAL_DEMO_TRANSACTIONS: DemoWorkerTransaction[] = [
  {
    id: 'tx-1',
    workerId: 'w-1',
    type: 'salary',
    amount: 2500,
    date: '2026-12-03',
    method: 'UPI',
    reference: 'UPI-102931',
    notes: 'Weekly wage payout',
  },
  {
    id: 'tx-2',
    workerId: 'w-2',
    type: 'advance',
    amount: 1000,
    date: '2026-12-02',
    method: 'Cash',
    notes: 'Personal advance',
  },
  {
    id: 'tx-3',
    workerId: 'w-3',
    type: 'salary',
    amount: 3300,
    date: '2026-12-04',
    method: 'Bank Transfer',
    reference: 'IMPS-55821',
    notes: 'Site B supervision payout',
  },
];
