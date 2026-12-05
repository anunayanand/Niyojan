'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Plus,
  Calendar,
  Wifi,
  Battery,
  Users,
  Wallet,
  FolderKanban,
  FileText,
  LayoutDashboard,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';

interface ScreenSpec {
  id: string;
  num: string;
  title: string;
  headline: string;
  description: string;
}

const SCREENS: ScreenSpec[] = [
  {
    id: 'dashboard',
    num: '01',
    title: 'Dashboard',
    headline: 'A calm business overview every morning.',
    description:
      'Review workforce presence, pending worker wages, company receivables, recent activity, and active sites without digging through menus.',
  },
  {
    id: 'directory',
    num: '02',
    title: 'Worker Directory',
    headline: 'Every worker, trade, and site assignment in one table.',
    description:
      'Search by name or code, filter by project site, inspect daily wage rates, and add new workers in seconds.',
  },
  {
    id: 'profile',
    num: '03',
    title: 'Worker Profile',
    headline: 'Complete identity, rates, and settlement ledger.',
    description:
      'Open any worker profile to see attendance totals, earned wages, salary paid, advances taken, remaining balance, and payment history.',
  },
  {
    id: 'attendance',
    num: '04',
    title: 'Attendance Calendar',
    headline: 'Natural monthly calendar with one-tap status marking.',
    description:
      'Switch dates on the monthly calendar, mark Present, Half-Day, Absent, or Weekly Off, and view live daily counts.',
  },
  {
    id: 'wages',
    num: '05',
    title: 'Wage and Payment Management',
    headline: 'Accurate wage balances with instant payout recording.',
    description:
      'Compare earned wages against payouts and advances, then record Salary or Advance transactions with UPI, Cash, or Bank Transfer.',
  },
  {
    id: 'billing',
    num: '06',
    title: 'Company Billing',
    headline: 'Clear separation between billed amounts and receipts.',
    description:
      'Track worker-specific client rates, total billable amounts, installment receipts, and outstanding company balances.',
  },
  {
    id: 'expenses',
    num: '07',
    title: 'Expense Management',
    headline: 'Every material, fuel, and equipment cost logged by site.',
    description:
      'Record site expenses with category, project assignment, payment method, and date for true project cost visibility.',
  },
  {
    id: 'projects',
    num: '08',
    title: 'Project Overview',
    headline: 'Compare labour cost, expenses, and billing per site.',
    description:
      'See assigned workers, attendance, labour cost, expenses, billing, and outstanding balances across every active site.',
  },
  {
    id: 'reports',
    num: '09',
    title: 'Financial Reports',
    headline: 'Business-grade statements ready to share.',
    description:
      'Generate Worker Salary Statements, Payment Receipts, Billing Statements, Attendance Reports, Expense Reports, and Financial Summaries.',
  },
];

function DesktopScreen({ screenId }: { screenId: string }) {
  return (
    <div className="clay-card overflow-hidden">
      {/* Realistic Software Chrome */}
      <div className="flex items-center justify-between border-b border-border bg-surface-bg px-5 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-navy">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>Niyojan Desktop Preview</span>
          <span className="text-secondary-text font-normal">
            / {SCREENS.find((s) => s.id === screenId)?.title}
          </span>
        </div>
        <span className="text-[11px] text-secondary-text">Illustrative sample data</span>
      </div>

      <div className="p-5 sm:p-6 min-h-[430px]">
        {/* 1. DASHBOARD */}
        {screenId === 'dashboard' && (
          <div className="space-y-5">
            <div className="grid grid-cols-4 divide-x divide-border rounded-xl border border-border">
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Workforce</div>
                <div className="mt-1 text-xl font-bold tabular-nums text-navy">25</div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Attendance Today</div>
                <div className="mt-1 text-xl font-bold tabular-nums text-success">22 Present</div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Pending Wages</div>
                <div className="mt-1 text-xl font-bold tabular-nums text-primary">₹18,500</div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Receivables</div>
                <div className="mt-1 text-xl font-bold tabular-nums text-navy">₹1,45,000</div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7 rounded-xl border border-border">
                <div className="border-b border-border px-4 py-2.5 text-xs font-semibold text-navy">
                  Recent Activity
                </div>
                <div className="divide-y divide-border text-xs">
                  {[
                    ['Attendance marked for Site A (12 workers)', '09:15 AM'],
                    ['Salary payout ₹2,500 to Rajesh Kumar (UPI)', 'Yesterday'],
                    ['Client receipt ₹1,20,000 from Apex Infra', '03 Dec'],
                    ['Expense ₹8,400 logged: 20 Bags Cement', '02 Dec'],
                  ].map(([ev, time]) => (
                    <div key={ev} className="flex justify-between px-4 py-2.5">
                      <span className="text-main-text">{ev}</span>
                      <span className="text-secondary-text">{time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-5 rounded-xl border border-border">
                <div className="border-b border-border px-4 py-2.5 text-xs font-semibold text-navy">
                  Project Overview
                </div>
                <div className="divide-y divide-border text-xs">
                  {[
                    ['Site A · Commercial Tower', '12 workers', '₹2,10,000'],
                    ['Site B · Warehouse', '8 workers', '₹1,75,000'],
                    ['Site C · Residential Block', '5 workers', '₹1,00,000'],
                  ].map(([site, count, billed]) => (
                    <div key={site} className="px-4 py-2.5">
                      <div className="font-semibold text-navy">{site}</div>
                      <div className="mt-0.5 flex justify-between text-[11px] text-secondary-text">
                        <span>{count}</span>
                        <span className="font-semibold text-navy tabular-nums">{billed}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. WORKER DIRECTORY */}
        {screenId === 'directory' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-bg px-3 py-1.5 text-xs text-secondary-text w-52">
                  <Search className="h-3.5 w-3.5" />
                  <span>Search worker or code...</span>
                </div>
                <div className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-navy">
                  Site: All Projects
                </div>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Worker
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-bg text-[11px] font-semibold uppercase text-secondary-text">
                  <tr>
                    <th className="px-3.5 py-2.5">Worker</th>
                    <th className="px-3.5 py-2.5">Designation</th>
                    <th className="px-3.5 py-2.5">Site</th>
                    <th className="px-3.5 py-2.5 text-right">Daily Wage</th>
                    <th className="px-3.5 py-2.5">Today</th>
                    <th className="px-3.5 py-2.5 text-right">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ['Rajesh Kumar', 'WRK-01', 'Mason', 'Site A', '₹850', 'Present', '₹1,325 due'],
                    ['Amit Sharma', 'WRK-02', 'Electrician', 'Site B', '₹950', 'Present', 'Settled'],
                    ['Suresh Pal', 'WRK-03', 'Helper', 'Site A', '₹600', 'Half-Day', '₹900 due'],
                    ['Deepak Singh', 'WRK-04', 'Welder', 'Site C', '₹900', 'Present', '₹1,600 due'],
                    ['Mohan Lal', 'WRK-05', 'Carpenter', 'Site B', '₹800', 'Absent', 'Settled'],
                  ].map(([name, code, role, site, wage, att, pay]) => (
                    <tr key={code}>
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-navy">{name}</div>
                        <div className="text-[10px] text-secondary-text">{code}</div>
                      </td>
                      <td className="px-3.5 py-2.5 text-secondary-text">{role}</td>
                      <td className="px-3.5 py-2.5 text-navy">{site}</td>
                      <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-navy">
                        {wage}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            att === 'Present'
                              ? 'bg-success/10 text-success'
                              : att === 'Half-Day'
                                ? 'bg-warning/15 text-warning'
                                : 'bg-danger/10 text-danger'
                          }`}
                        >
                          {att}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-medium text-primary">{pay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. WORKER PROFILE */}
        {screenId === 'profile' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-bg p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-navy">Rajesh Kumar</span>
                  <span className="rounded bg-light-blue px-2 py-0.5 text-[11px] font-semibold text-primary">
                    WRK-01
                  </span>
                </div>
                <div className="mt-1 text-xs text-secondary-text">
                  Senior Mason · Site A — Commercial Tower · +91 98201 44120
                </div>
              </div>
              <div className="text-right text-xs">
                <div className="text-secondary-text">
                  Worker Rate: <strong className="text-navy">₹850/day</strong>
                </div>
                <div className="text-secondary-text">
                  Company Rate: <strong className="text-navy">₹1,200/day</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 divide-x divide-border rounded-xl border border-border text-center">
              {[
                ['Payable Days', '4.5', 'text-navy'],
                ['Total Earned', '₹3,825', 'text-navy'],
                ['Salary Paid', '₹2,000', 'text-success'],
                ['Advances', '₹500', 'text-warning'],
                ['Remaining', '₹1,325', 'text-primary'],
              ].map(([lbl, val, cls]) => (
                <div key={lbl} className="p-3">
                  <div className="text-[10px] text-secondary-text">{lbl}</div>
                  <div className={`mt-1 text-base font-bold tabular-nums ${cls}`}>{val}</div>
                </div>
              ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <div className="border-b border-border bg-surface-bg px-4 py-2 text-xs font-semibold text-navy">
                Transaction History
              </div>
              <div className="divide-y divide-border text-xs">
                {[
                  ['04 Dec 2026', 'Salary Payout', 'UPI · Ref #8421', '₹2,000.00'],
                  ['02 Dec 2026', 'Mid-Week Advance', 'Cash · Site A', '₹500.00'],
                ].map(([dt, type, method, amt]) => (
                  <div key={dt} className="flex items-center justify-between px-4 py-2.5">
                    <div>
                      <span className="font-semibold text-navy">{type}</span>
                      <span className="ml-2 text-secondary-text">
                        {dt} · {method}
                      </span>
                    </div>
                    <span className="font-bold tabular-nums text-navy">{amt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. ATTENDANCE CALENDAR */}
        {screenId === 'attendance' && (
          <div className="grid grid-cols-12 gap-4">
            {/* Monthly Calendar Grid */}
            <div className="col-span-5 rounded-xl border border-border p-3.5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-navy">December 2026</span>
                <Calendar className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-secondary-text mb-1.5">
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                <span />
                {Array.from({ length: 20 }, (_, i) => i + 1).map((day) => {
                  const isSelected = day === 5;
                  const marked = day <= 5;
                  return (
                    <span
                      key={day}
                      className={`flex h-7 items-center justify-center rounded-md font-medium ${
                        isSelected
                          ? 'bg-primary text-white font-bold'
                          : marked
                            ? 'bg-light-blue text-navy'
                            : 'text-secondary-text'
                      }`}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>
              <div className="mt-3 border-t border-border pt-2.5 flex justify-between text-[10px] text-secondary-text">
                <span className="text-success font-semibold">3 Present</span>
                <span className="text-warning font-semibold">1 Half</span>
                <span className="text-danger font-semibold">1 Absent</span>
              </div>
            </div>

            {/* Worker Attendance List for Selected Date */}
            <div className="col-span-7 rounded-xl border border-border overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-surface-bg px-4 py-2.5 text-xs">
                <span className="font-semibold text-navy">05 Dec 2026 · Daily Marking</span>
                <span className="text-[11px] text-primary font-medium">Mark All Present</span>
              </div>
              <div className="divide-y divide-border text-xs">
                {[
                  { name: 'Rajesh Kumar', site: 'Site A', status: 'P' },
                  { name: 'Amit Sharma', site: 'Site B', status: 'P' },
                  { name: 'Suresh Pal', site: 'Site A', status: 'H' },
                  { name: 'Deepak Singh', site: 'Site C', status: 'P' },
                  { name: 'Mohan Lal', site: 'Site B', status: 'WO' },
                ].map((row) => (
                  <div key={row.name} className="flex items-center justify-between px-4 py-2.5">
                    <div>
                      <div className="font-semibold text-navy">{row.name}</div>
                      <div className="text-[10px] text-secondary-text">{row.site}</div>
                    </div>
                    <div className="flex gap-1 text-[10px] font-semibold">
                      {[
                        { k: 'P', cls: 'bg-success text-white' },
                        { k: 'H', cls: 'bg-warning text-white' },
                        { k: 'A', cls: 'bg-danger text-white' },
                        { k: 'WO', cls: 'bg-secondary-text text-white' },
                      ].map((opt) => (
                        <span
                          key={opt.k}
                          className={`rounded px-2 py-1 ${
                            row.status === opt.k
                              ? opt.cls
                              : 'border border-border bg-white text-secondary-text'
                          }`}
                        >
                          {opt.k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. WAGE AND PAYMENT MANAGEMENT */}
        {screenId === 'wages' && (
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-7 overflow-hidden rounded-xl border border-border">
              <div className="border-b border-border bg-surface-bg px-4 py-2.5 text-xs font-semibold text-navy">
                Worker Wage Balances
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border text-[10px] uppercase text-secondary-text">
                  <tr>
                    <th className="px-3 py-2">Worker</th>
                    <th className="px-3 py-2 text-right">Earned</th>
                    <th className="px-3 py-2 text-right">Paid + Adv</th>
                    <th className="px-3 py-2 text-right">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums">
                  {[
                    ['Rajesh Kumar', '₹3,825', '₹2,500', '₹1,325'],
                    ['Amit Sharma', '₹4,750', '₹3,500', '₹1,250'],
                    ['Suresh Pal', '₹2,100', '₹1,200', '₹900'],
                    ['Deepak Singh', '₹3,600', '₹2,000', '₹1,600'],
                  ].map(([w, e, p, r]) => (
                    <tr key={w}>
                      <td className="px-3 py-2.5 font-semibold text-navy">{w}</td>
                      <td className="px-3 py-2.5 text-right">{e}</td>
                      <td className="px-3 py-2.5 text-right text-success">{p}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-primary">{r}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Realistic Payment Dialog Preview */}
            <div className="col-span-5 rounded-xl border border-primary/25 bg-surface-bg p-4 space-y-3">
              <div className="text-xs font-bold text-navy border-b border-border pb-2">
                Record Payment
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="rounded-lg border border-border bg-white px-3 py-2">
                  <span className="text-secondary-text">Worker:</span>{' '}
                  <strong className="text-navy">Rajesh Kumar</strong>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-primary bg-light-blue px-2.5 py-1.5 text-center font-semibold text-primary">
                    Salary
                  </div>
                  <div className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-center text-secondary-text">
                    Advance
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-white px-3 py-2 flex justify-between">
                  <span className="text-secondary-text">Amount</span>
                  <strong className="text-navy tabular-nums">₹1,325.00</strong>
                </div>
                <div className="rounded-lg border border-border bg-white px-3 py-2 flex justify-between">
                  <span className="text-secondary-text">Method</span>
                  <strong className="text-navy">UPI</strong>
                </div>
                <div className="rounded-lg bg-primary py-2 text-center font-semibold text-white">
                  Confirm Payout
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. COMPANY BILLING */}
        {screenId === 'billing' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border">
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Total Billed</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy">₹4,85,000</div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Receipts Collected</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-success">₹3,40,000</div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] text-secondary-text">Outstanding Balance</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-danger">₹1,45,000</div>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-bg text-[10px] uppercase text-secondary-text">
                  <tr>
                    <th className="px-3.5 py-2.5">Invoice &amp; Company</th>
                    <th className="px-3.5 py-2.5">Project</th>
                    <th className="px-3.5 py-2.5 text-right">Billed</th>
                    <th className="px-3.5 py-2.5 text-right">Received</th>
                    <th className="px-3.5 py-2.5 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums">
                  {[
                    ['INV-01 · Apex Infra Ltd', 'Site A (₹1,200/day rate)', '₹2,10,000', '₹2,10,000', '₹0'],
                    ['INV-02 · Metro Logistics', 'Site B (₹1,300/day rate)', '₹1,75,000', '₹1,30,000', '₹45,000'],
                    ['INV-03 · Horizon Homes', 'Site C (₹1,150/day rate)', '₹1,00,000', '₹0', '₹1,00,000'],
                  ].map(([inv, proj, b, r, o]) => (
                    <tr key={inv}>
                      <td className="px-3.5 py-2.5 font-semibold text-navy">{inv}</td>
                      <td className="px-3.5 py-2.5 text-secondary-text">{proj}</td>
                      <td className="px-3.5 py-2.5 text-right">{b}</td>
                      <td className="px-3.5 py-2.5 text-right text-success font-medium">{r}</td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-danger">{o}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. EXPENSE MANAGEMENT */}
        {screenId === 'expenses' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-bg px-4 py-3 text-xs">
              <span className="font-semibold text-navy">Total Site Expenses (Sample Period)</span>
              <span className="text-base font-bold tabular-nums text-navy">₹68,500.00</span>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-bg text-[10px] uppercase text-secondary-text">
                  <tr>
                    <th className="px-3.5 py-2.5">Date</th>
                    <th className="px-3.5 py-2.5">Expense</th>
                    <th className="px-3.5 py-2.5">Category</th>
                    <th className="px-3.5 py-2.5">Site</th>
                    <th className="px-3.5 py-2.5">Method</th>
                    <th className="px-3.5 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums">
                  {[
                    ['04 Dec', '20 Bags Cement', 'Materials', 'Site A', 'Bank', '₹8,400'],
                    ['03 Dec', 'Generator Diesel', 'Fuel', 'Site B', 'UPI', '₹3,200'],
                    ['02 Dec', 'Scaffolding Transport', 'Transport', 'Site C', 'Cash', '₹4,500'],
                    ['01 Dec', 'Safety Helmets (25x)', 'Safety', 'Site A', 'UPI', '₹6,250'],
                  ].map(([dt, title, cat, site, m, amt]) => (
                    <tr key={title}>
                      <td className="px-3.5 py-2.5 text-secondary-text">{dt}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-navy">{title}</td>
                      <td className="px-3.5 py-2.5 text-secondary-text">{cat}</td>
                      <td className="px-3.5 py-2.5 text-navy">{site}</td>
                      <td className="px-3.5 py-2.5 text-secondary-text">{m}</td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-navy">{amt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. PROJECT OVERVIEW */}
        {screenId === 'projects' && (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-bg text-[10px] uppercase text-secondary-text">
                <tr>
                  <th className="px-3.5 py-2.5">Project Site</th>
                  <th className="px-3.5 py-2.5 text-right">Workers</th>
                  <th className="px-3.5 py-2.5 text-right">Att.</th>
                  <th className="px-3.5 py-2.5 text-right">Labour</th>
                  <th className="px-3.5 py-2.5 text-right">Expenses</th>
                  <th className="px-3.5 py-2.5 text-right">Billed</th>
                  <th className="px-3.5 py-2.5 text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {[
                  ['Site A · Commercial Tower', '12', '92%', '₹86,400', '₹32,000', '₹2,10,000', '₹0'],
                  ['Site B · Warehouse', '8', '88%', '₹62,000', '₹22,500', '₹1,75,000', '₹45,000'],
                  ['Site C · Residential Block', '5', '84%', '₹43,600', '₹14,000', '₹1,00,000', '₹1,00,000'],
                ].map(([site, w, a, l, e, b, d]) => (
                  <tr key={site}>
                    <td className="px-3.5 py-3 font-semibold text-navy">{site}</td>
                    <td className="px-3.5 py-3 text-right">{w}</td>
                    <td className="px-3.5 py-3 text-right text-success font-semibold">{a}</td>
                    <td className="px-3.5 py-3 text-right">{l}</td>
                    <td className="px-3.5 py-3 text-right">{e}</td>
                    <td className="px-3.5 py-3 text-right font-semibold text-navy">{b}</td>
                    <td className="px-3.5 py-3 text-right font-bold text-danger">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 9. FINANCIAL REPORTS */}
        {screenId === 'reports' && (
          <div className="rounded-xl border border-border bg-surface-bg p-5">
            <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between border-b border-border pb-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    Generated Business Document
                  </div>
                  <div className="text-base font-bold text-navy">
                    Worker Salary &amp; Financial Statement
                  </div>
                </div>
                <span className="rounded border border-border px-2 py-0.5 text-[10px] font-medium text-secondary-text">
                  Sample PDF
                </span>
              </div>

              <div className="mt-4 space-y-2 text-xs tabular-nums">
                <div className="flex justify-between py-1">
                  <span className="text-secondary-text">Gross Company Billing</span>
                  <span className="font-semibold text-navy">₹4,85,000.00</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-secondary-text">Total Worker Wage Obligations</span>
                  <span className="font-semibold text-navy">₹1,92,000.00</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-secondary-text">Site &amp; Material Expenses</span>
                  <span className="font-semibold text-navy">₹68,500.00</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2.5 font-bold text-navy">
                  <span>Projected Operating Margin</span>
                  <span className="text-success">₹2,24,500.00</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MobileAndroidScreen({ screenId }: { screenId: string }) {
  const screenMeta = SCREENS.find((s) => s.id === screenId) ?? SCREENS[0];

  return (
    <div className="mx-auto w-full max-w-[340px] rounded-[38px] bg-gradient-to-b from-[#1E4888] to-[#122B54] p-2.5 shadow-[0_24px_48px_-12px_rgba(23,59,112,0.45),inset_0_2px_4px_rgba(255,255,255,0.28)]">
      <div className="overflow-hidden rounded-[28px] bg-[#F7FAFF]">
        {/* Android Status Bar */}
        <div className="flex items-center justify-between bg-surface-bg px-5 py-2 text-[10px] font-semibold text-navy">
          <span>09:30</span>
          <div className="flex items-center gap-1.5">
            <Wifi className="h-3 w-3" />
            <Battery className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* App Header */}
        <div className="border-b border-border px-4 py-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold text-primary uppercase">Niyojan App</div>
            <div className="text-sm font-bold text-navy">{screenMeta.title}</div>
          </div>
          <span className="rounded-full bg-light-blue px-2.5 py-0.5 text-[10px] font-semibold text-primary">
            Demo
          </span>
        </div>

        {/* Dedicated Mobile Screen Body */}
        <div className="min-h-[300px] p-4 space-y-3 text-xs">
          {screenId === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-border p-3">
                  <div className="text-[10px] text-secondary-text">Present Today</div>
                  <div className="mt-0.5 text-lg font-bold text-success">22 / 25</div>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <div className="text-[10px] text-secondary-text">Pending Wages</div>
                  <div className="mt-0.5 text-lg font-bold text-primary">₹18,500</div>
                </div>
              </div>
              <div className="rounded-xl border border-border divide-y divide-border">
                <div className="px-3 py-2 font-semibold text-navy bg-surface-bg">Recent Activity</div>
                <div className="px-3 py-2.5 flex justify-between">
                  <span>Site A Attendance</span>
                  <span className="text-success font-semibold">12 Present</span>
                </div>
                <div className="px-3 py-2.5 flex justify-between">
                  <span>Rajesh Kumar Payout</span>
                  <span className="font-semibold">₹2,500</span>
                </div>
              </div>
            </>
          )}

          {(screenId === 'directory' || screenId === 'profile') && (
            <div className="space-y-2.5">
              {[
                ['Rajesh Kumar', 'Mason · Site A', '₹850/day'],
                ['Amit Sharma', 'Electrician · Site B', '₹950/day'],
                ['Suresh Pal', 'Helper · Site A', '₹600/day'],
              ].map(([n, r, w]) => (
                <div key={n} className="rounded-xl border border-border p-3 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-navy">{n}</div>
                    <div className="text-[10px] text-secondary-text">{r}</div>
                  </div>
                  <span className="font-bold text-primary">{w}</span>
                </div>
              ))}
            </div>
          )}

          {screenId === 'attendance' && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-light-blue px-3 py-2 flex justify-between font-semibold text-navy">
                <span>05 Dec 2026</span>
                <span className="text-primary">22 Present</span>
              </div>
              {[
                ['Rajesh Kumar', 'P'],
                ['Amit Sharma', 'P'],
                ['Suresh Pal', 'H'],
              ].map(([name, st]) => (
                <div key={name} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <span className="font-semibold text-navy">{name}</span>
                  <span
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold text-white ${
                      st === 'P' ? 'bg-success' : 'bg-warning'
                    }`}
                  >
                    {st === 'P' ? 'Present' : 'Half-Day'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {['wages', 'billing', 'expenses', 'projects', 'reports'].includes(screenId) && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-border bg-surface-bg p-3">
                <div className="text-[10px] text-secondary-text">{screenMeta.title}</div>
                <div className="mt-1 text-sm font-bold text-navy">{screenMeta.headline}</div>
              </div>
              <div className="rounded-xl border border-border divide-y divide-border">
                <div className="p-3 flex justify-between">
                  <span className="text-secondary-text">Company Billing</span>
                  <span className="font-bold text-navy">₹4,85,000</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-secondary-text">Receipts</span>
                  <span className="font-bold text-success">₹3,40,000</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-secondary-text">Worker Wages Due</span>
                  <span className="font-bold text-primary">₹18,500</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Android App Navigation */}
        <div className="grid grid-cols-5 border-t border-border bg-surface-bg py-2 text-[9px] text-secondary-text">
          {[
            { label: 'Home', icon: LayoutDashboard },
            { label: 'Workers', icon: Users },
            { label: 'Wages', icon: Wallet },
            { label: 'Sites', icon: FolderKanban },
            { label: 'Reports', icon: FileText },
          ].map((nav, i) => {
            const Icon = nav.icon;
            return (
              <div key={nav.label} className={`flex flex-col items-center gap-0.5 ${i === 0 ? 'text-primary font-semibold' : ''}`}>
                <Icon className="h-3.5 w-3.5" />
                <span>{nav.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProductShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeScreen = SCREENS[activeIndex];

  return (
    <section className="bg-white py-20 sm:py-28 border-b border-border">
      <PageContainer>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-primary">
            Interactive Product Tour
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Explore every screen inside Niyojan.
          </h2>
          <p className="mt-3 text-base text-secondary-text">
            Select any module below to inspect how Niyojan handles daily site operations, payroll,
            client billing, and financial reporting.
          </p>
        </div>

        {/* Desktop Two-Column Editorial Product Tour */}
        <div className="mt-12 hidden lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
          {/* Left: Vertical 9-Screen Navigation */}
          <div className="lg:col-span-4 min-w-0 space-y-2">
            {SCREENS.map((screen, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full rounded-2xl py-3.5 px-4 text-left transition-all ${
                    isActive
                      ? 'clay-card-soft border-primary/25'
                      : 'hover:bg-surface-bg'
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isActive ? 'text-primary' : 'text-secondary-text'
                      }`}
                    >
                      {screen.num}
                    </span>
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          isActive ? 'text-primary' : 'text-navy'
                        }`}
                      >
                        {screen.title}
                      </div>
                      {isActive && (
                        <p className="mt-1 text-xs leading-relaxed text-secondary-text">
                          {screen.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Large Realistic Application Screen */}
          <div className="lg:col-span-8 min-w-0 lg:sticky lg:top-24">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-navy">{activeScreen.headline}</h3>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <DesktopScreen screenId={activeScreen.id} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Dedicated Mobile Experience (< lg) */}
        <div className="mt-10 lg:hidden">
          <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 px-0.5">
            {SCREENS.map((screen, idx) => (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`shrink-0 px-4 py-2 text-xs font-semibold transition-all ${
                  idx === activeIndex ? 'clay-btn-primary' : 'clay-btn-secondary'
                }`}
              >
                {screen.num} · {screen.title}
              </button>
            ))}
          </div>

          <div className="mt-4 mb-6 text-center">
            <h3 className="text-lg font-bold text-navy">{activeScreen.headline}</h3>
            <p className="mt-1 text-sm text-secondary-text">{activeScreen.description}</p>
          </div>

          <MobileAndroidScreen screenId={activeScreen.id} />
        </div>
      </PageContainer>
    </section>
  );
}
