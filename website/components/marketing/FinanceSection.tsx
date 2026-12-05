'use client';

import React from 'react';
import { PageContainer } from '@/components/layout/PageContainer';

export function FinanceSection() {
  return (
    <section className="bg-navy py-20 text-white sm:py-24">
      <PageContainer>
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-secondary">
              Financial Accounting
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Clear separation between billing, receipts, and obligations.
            </h2>
          </div>
          <span className="text-xs text-white/65">Illustrative demo figures</span>
        </div>

        {/* 3D Claymorphism Financial Ledger */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: Primary Cash Position */}
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="clay-navy-card p-6">
              <div className="text-xs font-medium text-white/70">Total Company Billing</div>
              <div className="mt-1.5 text-4xl font-bold tabular-nums tracking-tight text-white sm:text-5xl">
                ₹4,85,000
              </div>
              <p className="mt-2 text-sm text-white/70">
                Across 3 active client projects billed on worker-specific daily rates.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="clay-navy-card p-5">
                <div className="text-xs text-white/70">Cash Received</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-success">₹3,40,000</div>
                <div className="mt-0.5 text-xs text-white/60">70.1% collected</div>
              </div>
              <div className="clay-navy-card p-5">
                <div className="text-xs text-white/70">Outstanding</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-warning">₹1,45,000</div>
                <div className="mt-0.5 text-xs text-white/60">2 open invoices</div>
              </div>
            </div>
          </div>

          {/* Right: Structured Cost & Margin Ledger */}
          <div className="lg:col-span-7 min-w-0">
            <div className="clay-navy-card overflow-hidden">
              <div className="border-b border-white/15 px-6 py-4 text-xs font-semibold text-white/85">
                Project Cost &amp; Obligation Breakdown
              </div>
              <div className="divide-y divide-white/10 text-sm">
                <div className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <div className="font-semibold text-white">Worker Wage Obligations</div>
                    <div className="text-xs text-white/60">
                      ₹1,73,500 settled · ₹18,500 pending balance
                    </div>
                  </div>
                  <div className="text-lg font-bold tabular-nums text-white shrink-0">
                    ₹1,92,000
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <div className="font-semibold text-white">Site &amp; Material Expenses</div>
                    <div className="text-xs text-white/60">
                      Cement, generator fuel, equipment &amp; transport
                    </div>
                  </div>
                  <div className="text-lg font-bold tabular-nums text-white shrink-0">₹68,500</div>
                </div>

                <div className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <div className="font-semibold text-white">Total Project Costs</div>
                    <div className="text-xs text-white/60">Labour obligations + site expenses</div>
                  </div>
                  <div className="text-lg font-bold tabular-nums text-white/90 shrink-0">
                    ₹2,60,500
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 bg-white/[0.06] px-6 py-5">
                  <div>
                    <div className="font-bold text-white">Projected Operating Margin</div>
                    <div className="text-xs text-white/65">
                      Company billing minus total project costs
                    </div>
                  </div>
                  <div className="text-2xl font-bold tabular-nums text-success shrink-0">
                    ₹2,24,500
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
