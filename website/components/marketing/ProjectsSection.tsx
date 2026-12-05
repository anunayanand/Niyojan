'use client';

import React from 'react';
import { PageContainer } from '@/components/layout/PageContainer';

const SITE_ROWS = [
  {
    name: 'Site A — Commercial Tower',
    location: 'BKC, Mumbai',
    workers: 12,
    attendance: '92%',
    labourCost: '₹86,400',
    expenses: '₹32,000',
    billing: '₹2,10,000',
    outstanding: '₹0',
  },
  {
    name: 'Site B — Warehouse Expansion',
    location: 'Chakan, Pune',
    workers: 8,
    attendance: '88%',
    labourCost: '₹62,000',
    expenses: '₹22,500',
    billing: '₹1,75,000',
    outstanding: '₹45,000',
  },
  {
    name: 'Site C — Residential Block',
    location: 'Thane West',
    workers: 5,
    attendance: '84%',
    labourCost: '₹43,600',
    expenses: '₹14,000',
    billing: '₹1,00,000',
    outstanding: '₹1,00,000',
  },
];

export function ProjectsSection() {
  return (
    <section className="bg-surface-bg py-20 sm:py-24 border-b border-border">
      <PageContainer>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-primary">
              Multi-Site Comparison
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              Compare every project side by side.
            </h2>
            <p className="mt-3 text-base text-secondary-text">
              See workforce headcount, attendance rate, labour cost, expenses, and client billing
              for each site in a single comparison ledger.
            </p>
          </div>
          <span className="text-xs text-secondary-text">Illustrative sample sites</span>
        </div>

        {/* Dedicated Mobile 3D Clay Site Cards (< md) */}
        <div className="mt-8 space-y-4 md:hidden">
          {SITE_ROWS.map((site) => (
            <div key={site.name} className="clay-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-navy">{site.name}</h3>
                  <p className="text-xs text-secondary-text">
                    {site.location} · {site.workers} workers
                  </p>
                </div>
                <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success shrink-0">
                  {site.attendance}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <div className="clay-inset p-3">
                  <div className="text-[11px] text-secondary-text">Labour Cost</div>
                  <div className="mt-0.5 font-bold text-navy">{site.labourCost}</div>
                </div>
                <div className="clay-inset p-3">
                  <div className="text-[11px] text-secondary-text">Expenses</div>
                  <div className="mt-0.5 font-bold text-navy">{site.expenses}</div>
                </div>
                <div className="clay-inset p-3">
                  <div className="text-[11px] text-secondary-text">Client Billing</div>
                  <div className="mt-0.5 font-bold text-primary">{site.billing}</div>
                </div>
                <div className="clay-inset p-3">
                  <div className="text-[11px] text-secondary-text">Outstanding</div>
                  <div className="mt-0.5 font-bold text-danger">{site.outstanding}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop & Tablet Comparison Table (md+) */}
        <div className="mt-10 hidden md:block clay-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-bg text-xs font-semibold text-secondary-text">
                <tr>
                  <th className="px-5 py-3.5">Project Site</th>
                  <th className="px-4 py-3.5 text-right">Workers</th>
                  <th className="px-4 py-3.5 text-right">Attendance</th>
                  <th className="px-4 py-3.5 text-right">Labour Cost</th>
                  <th className="px-4 py-3.5 text-right">Expenses</th>
                  <th className="px-4 py-3.5 text-right">Client Billing</th>
                  <th className="px-5 py-3.5 text-right">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {SITE_ROWS.map((site) => (
                  <tr key={site.name} className="hover:bg-surface-bg/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-navy">{site.name}</div>
                      <div className="text-xs text-secondary-text">{site.location}</div>
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-navy">{site.workers}</td>
                    <td className="px-4 py-4 text-right font-semibold text-success">
                      {site.attendance}
                    </td>
                    <td className="px-4 py-4 text-right text-navy">{site.labourCost}</td>
                    <td className="px-4 py-4 text-right text-navy">{site.expenses}</td>
                    <td className="px-4 py-4 text-right font-semibold text-navy">
                      {site.billing}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-danger">
                      {site.outstanding}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border bg-light-blue/60 text-sm font-bold text-navy tabular-nums">
                <tr>
                  <td className="px-5 py-4">Portfolio Total (3 Sites)</td>
                  <td className="px-4 py-4 text-right">25</td>
                  <td className="px-4 py-4 text-right text-success">88%</td>
                  <td className="px-4 py-4 text-right">₹1,92,000</td>
                  <td className="px-4 py-4 text-right">₹68,500</td>
                  <td className="px-4 py-4 text-right text-primary">₹4,85,000</td>
                  <td className="px-5 py-4 text-right text-danger">₹1,45,000</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
