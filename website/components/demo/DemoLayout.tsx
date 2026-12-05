'use client';

import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Wallet,
  Building2,
  Receipt,
  FolderKanban,
  FileBarChart,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type DemoTabId =
  | 'overview'
  | 'workers'
  | 'attendance'
  | 'wages'
  | 'billing'
  | 'expenses'
  | 'projects'
  | 'reports';

export const DEMO_TABS: {
  id: DemoTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'workers', label: 'Workers', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'wages', label: 'Wages & Advances', icon: Wallet },
  { id: 'billing', label: 'Company Billing', icon: Building2 },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

interface DemoLayoutProps {
  activeTab: DemoTabId;
  onTabChange: (tab: DemoTabId) => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

export function DemoLayout({
  activeTab,
  onTabChange,
  onResetDemo,
  children,
}: DemoLayoutProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-6 sm:pt-28 lg:px-8">
      {/* Persistent Demo Banner */}
      <div className="mb-6 flex flex-col justify-between gap-3 rounded-3xl border border-primary/20 bg-light-blue p-4 sm:flex-row sm:items-center shadow-sm print:hidden">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#173B70]">
                Interactive Demo — Sample Data
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#2563EB] border border-[#E8EDF5]">
                100% Browser-Only
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#7B8496]">
              Explore workers, mark attendance, record payments, and preview financial reports. All
              edits stay in your browser.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onResetDemo}
          className="shrink-0 self-start sm:self-center"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo
        </Button>
      </div>

      {/* Mobile Horizontal Tab Bar */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden print:hidden">
        {DEMO_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                  : 'border-[#E8EDF5] bg-white text-[#7B8496] hover:text-[#172033]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Desktop Sidebar + Content */}
      <div className="flex gap-6">
        <aside className="hidden w-60 shrink-0 lg:block print:hidden">
          <div className="sticky top-24 rounded-2xl border border-[#E8EDF5] bg-white p-3 shadow-sm">
            <div className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#7B8496]">
              Workspace Modules
            </div>
            <nav className="space-y-1">
              {DEMO_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#F2F7FF] font-semibold text-[#2563EB]'
                        : 'text-[#7B8496] hover:bg-[#F7F9FD] hover:text-[#172033]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-[#2563EB]' : 'text-[#7B8496]'}`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
