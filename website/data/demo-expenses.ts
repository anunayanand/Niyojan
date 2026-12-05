import type { DemoExpense } from '@/types/finance';

export const EXPENSE_CATEGORIES = [
  'Site Materials',
  'Transport & Fuel',
  'Tools & Equipment',
  'Refreshments',
  'Miscellaneous',
] as const;

export const INITIAL_DEMO_EXPENSES: DemoExpense[] = [
  {
    id: 'exp-1',
    title: 'Cement & Binding Wire',
    category: 'Site Materials',
    amount: 4200,
    date: '2026-12-02',
    projectId: 'site-a',
    method: 'Bank Transfer',
    notes: 'Delivered to Site A store',
  },
  {
    id: 'exp-2',
    title: 'Material Tempo Freight',
    category: 'Transport & Fuel',
    amount: 1850,
    date: '2026-12-03',
    projectId: 'site-b',
    method: 'UPI',
    notes: 'Cable & conduit shifting',
  },
  {
    id: 'exp-3',
    title: 'Site Tea & Refreshments',
    category: 'Refreshments',
    amount: 650,
    date: '2026-12-05',
    projectId: 'site-c',
    method: 'Cash',
    notes: 'Morning shift crew',
  },
];
