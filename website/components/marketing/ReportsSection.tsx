'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ArrowRight } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';

const REPORT_DOCS = [
  {
    id: 'salary',
    title: 'Worker Salary Statement',
    badge: 'Payroll PDF',
    rows: [
      ['Rajesh Kumar (WRK-01)', '4.5 days', '₹3,825.00', '₹1,325.00 due'],
      ['Amit Sharma (WRK-02)', '5.0 days', '₹4,750.00', '₹1,250.00 due'],
      ['Deepak Singh (WRK-04)', '4.0 days', '₹3,600.00', '₹600.00 due'],
    ],
    totalLabel: 'Net Team Payable',
    totalValue: '₹18,500.00',
  },
  {
    id: 'receipt',
    title: 'Payment Receipt',
    badge: 'Voucher PDF',
    rows: [
      ['Recipient', 'Rajesh Kumar (Mason)', 'Method', 'UPI'],
      ['Payment Type', 'Salary Settlement', 'Date', '04 Dec 2026'],
      ['Reference ID', 'NIY-PAY-8421', 'Status', 'Confirmed'],
    ],
    totalLabel: 'Amount Paid',
    totalValue: '₹2,500.00',
  },
  {
    id: 'billing',
    title: 'Company Billing Statement',
    badge: 'Invoice PDF',
    rows: [
      ['INV-2026-01 · Apex Infra', 'Site A', '₹2,10,000', 'Paid'],
      ['INV-2026-02 · Metro Logistics', 'Site B', '₹1,75,000', '₹1,30,000 recd'],
      ['INV-2026-03 · Horizon Homes', 'Site C', '₹1,00,000', 'Pending'],
    ],
    totalLabel: 'Total Billed',
    totalValue: '₹4,85,000.00',
  },
  {
    id: 'attendance',
    title: 'Attendance Report',
    badge: 'Register PDF',
    rows: [
      ['Rajesh Kumar', '4 P · 1 H · 0 A', '4.5 Units', '90%'],
      ['Amit Sharma', '5 P · 0 H · 0 A', '5.0 Units', '100%'],
      ['Suresh Pal', '3 P · 1 H · 1 A', '3.5 Units', '70%'],
    ],
    totalLabel: 'Team Attendance Rate',
    totalValue: '88.0%',
  },
  {
    id: 'expense',
    title: 'Expense Report',
    badge: 'Ledger PDF',
    rows: [
      ['20 Bags Cement', 'Materials · Site A', 'Bank Transfer', '₹8,400.00'],
      ['Generator Diesel', 'Fuel · Site B', 'UPI', '₹3,200.00'],
      ['Scaffolding Transport', 'Transport · Site C', 'Cash', '₹4,500.00'],
    ],
    totalLabel: 'Total Site Expenses',
    totalValue: '₹68,500.00',
  },
  {
    id: 'summary',
    title: 'Financial Summary',
    badge: 'Executive PDF',
    rows: [
      ['Total Company Billing', 'All 3 Active Sites', 'Illustrative', '₹4,85,000.00'],
      ['Labour & Site Expenses', 'Wages + Materials', 'Illustrative', '₹2,60,500.00'],
      ['Cash Collected to Date', 'Receipts Logged', '70.1%', '₹3,40,000.00'],
    ],
    totalLabel: 'Projected Operating Margin',
    totalValue: '₹2,24,500.00',
  },
];

export function ReportsSection() {
  const [selectedId, setSelectedId] = useState('salary');
  const activeDoc = REPORT_DOCS.find((d) => d.id === selectedId) ?? REPORT_DOCS[0];

  return (
    <section className="bg-light-blue py-20 sm:py-28">
      <PageContainer>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Editorial Copy & 6-Document Selector */}
          <div className="lg:col-span-5 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Polished Documents
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              Reports built to share with clients and partners.
            </h2>
            <p className="mt-3 text-base text-secondary-text">
              Every record in Niyojan compiles into clean, structured statements ready to print or
              send.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {REPORT_DOCS.map((doc) => {
                const isActive = doc.id === selectedId;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`rounded-2xl px-4 py-3 text-left text-xs font-semibold transition-all ${
                      isActive ? 'clay-btn-primary' : 'clay-btn-secondary'
                    }`}
                  >
                    {doc.title}
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <Link
                href="/demo/"
                className="clay-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold"
              >
                <span>Open Interactive Demo</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Layered Document Sheet Preview */}
          <div className="relative lg:col-span-7 min-w-0">
            {/* Subtle background layered sheets */}
            <div
              aria-hidden="true"
              className="absolute inset-x-6 -top-3 bottom-3 rounded-3xl border border-border bg-white/70 shadow-sm"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeDoc.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="clay-card relative p-5 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Niyojan Document Preview
                      </div>
                      <h3 className="text-lg font-bold text-navy">{activeDoc.title}</h3>
                    </div>
                  </div>
                  <span className="rounded-full bg-surface-bg px-3 py-1 text-xs font-semibold text-navy border border-border">
                    {activeDoc.badge}
                  </span>
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <tbody className="divide-y divide-border">
                      {activeDoc.rows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-3 pr-3 font-semibold text-navy">{row[0]}</td>
                          <td className="py-3 px-2 text-secondary-text">{row[1]}</td>
                          <td className="py-3 px-2 text-secondary-text">{row[2]}</td>
                          <td className="py-3 pl-2 text-right font-bold text-navy">{row[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-2xl bg-surface-bg px-4 py-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-secondary-text">
                    {activeDoc.totalLabel}
                  </span>
                  <span className="text-lg font-bold text-primary">{activeDoc.totalValue}</span>
                </div>

                <p className="mt-3 text-[11px] text-secondary-text">
                  Sample illustrative document. Try generating live reports from demo data on the
                  Interactive Demo page.
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
