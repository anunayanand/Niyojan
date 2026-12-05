import React from 'react';
import {
  Users,
  CalendarCheck,
  Wallet,
  Building2,
  Receipt,
  FolderKanban,
  FileSpreadsheet,
  WifiOff,
  Check,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface BentoFeature {
  title: string;
  description: string;
  points: string[];
  icon: React.ReactNode;
  status?: 'available' | 'upcoming';
  span?: string;
}

const BENTO_FEATURES: BentoFeature[] = [
  {
    title: 'Worker Management',
    description: 'Keep every worker profile, designation, and rate organized.',
    points: [
      'Worker profiles & codes',
      'Designation & salary rates',
      'Individual wage settings',
      'Worker transaction history',
    ],
    icon: <Users className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-2',
  },
  {
    title: 'Attendance Management',
    description: 'Track daily site attendance accurately in seconds.',
    points: [
      'Calendar-based attendance',
      'Present, absent & half-day',
      'Overtime support (planned)',
      'Attendance summaries',
    ],
    icon: <CalendarCheck className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-1',
  },
  {
    title: 'Wage & Advance Management',
    description: 'Automatic wage math with clear advance ledgers.',
    points: [
      'Worker wage calculations',
      'Partial payments',
      'Advance tracking',
      'Remaining balances',
    ],
    icon: <Wallet className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-1',
  },
  {
    title: 'Company Billing',
    description: 'Generate company invoices directly from verified attendance.',
    points: [
      'Company-wise billing',
      'Worker-specific company rates',
      'Installment-based receipts',
      'Outstanding balances',
    ],
    icon: <Building2 className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-2',
  },
  {
    title: 'Expense Management',
    description: 'Record site and operational costs with clear categories.',
    points: [
      'Record expenses',
      'Categorize expenses',
      'Track spending',
      'Generate expense reports',
    ],
    icon: <Receipt className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-1',
  },
  {
    title: 'Project & Site Management',
    description: 'Organize multiple sites, crews, and site-level budgets.',
    points: [
      'Create projects and sites',
      'Assign workers',
      'Track site-specific costs',
      'Compare project performance',
    ],
    icon: <FolderKanban className="h-5 w-5" />,
    status: 'upcoming',
    span: 'md:col-span-1',
  },
  {
    title: 'Reports & Exports',
    description: 'Share clean statements and spreadsheet backups anytime.',
    points: [
      'Excel reports (.xlsx)',
      'PDF statements',
      'Attendance summaries',
      'Financial reports',
    ],
    icon: <FileSpreadsheet className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-1',
  },
  {
    title: 'Offline Attendance',
    description: 'Keep marking attendance on remote sites without internet.',
    points: [
      'Record attendance while offline',
      'Synchronize when connectivity returns',
      'Show sync status',
      'Review conflicts where needed',
    ],
    icon: <WifiOff className="h-5 w-5" />,
    status: 'available',
    span: 'md:col-span-3',
  },
];

export function FeatureGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {BENTO_FEATURES.map((item) => (
        <Card
          key={item.title}
          className={cn(
            'flex flex-col justify-between p-6 transition-shadow hover:shadow-elevated',
            item.span
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-light-blue text-primary">
                {item.icon}
              </span>
              {item.status === 'upcoming' ? (
                <Badge variant="warning">Planned / Upcoming</Badge>
              ) : (
                <Badge variant="success">Available</Badge>
              )}
            </div>

            <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
            <p className="mt-1.5 text-sm text-secondary-text">{item.description}</p>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {item.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2 text-xs font-medium text-main-text">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ))}
    </div>
  );
}
