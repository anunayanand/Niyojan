import { QueryClient } from '@tanstack/react-query';

/**
 * Invalidates all operational queries across Dashboard, Workers, Attendance,
 * Finance, Billing, Expenses, and Notes so UI updates immediately after any mutation.
 */
export function invalidateOperationalQueries(queryClient: QueryClient): void {
  const keys = [
    'dashboard-summary',
    'dashboard-pending',
    'dashboard-trends',
    'workers-list',
    'workers-active',
    'worker-summary',
    'worker-attendance',
    'worker-transactions',
    'worker-statement',
    'attendance-date',
    'finance-summary',
    'expenses-list',
    'billing-list',
    'receipts-list',
    'company-payments-outstanding',
    'worker-transactions-list',
    'notes-list',
  ];

  for (const key of keys) {
    queryClient.invalidateQueries({ queryKey: [key] });
  }
}
