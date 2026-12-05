'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Wallet,
  Receipt,
  FolderKanban,
  FileText,
  WifiOff,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { AttendanceRing } from '@/components/visuals/ConcentricSystem';

export function BentoFeatures() {
  return (
    <section className="bg-surface-bg py-20 sm:py-24">
      <PageContainer>
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Everything Connected
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Built for how real sites operate.
          </h2>
          <p className="mt-3 text-base text-secondary-text">
            Every attendance mark updates worker wages, project labour costs, and financial
            reports automatically.
          </p>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* 1. Large Worker Management Card (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="md:col-span-7 rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
                <Users className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-surface-bg px-3 py-1 text-xs font-semibold text-navy">
                Worker Directory
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold text-navy">
              Complete worker profiles &amp; wage rates
            </h3>
            <p className="mt-1.5 text-sm text-secondary-text">
              Store trade, daily wage, company billing rate, assigned site, and full ledger in one
              place.
            </p>

            {/* Mini Worker List Mockup */}
            <div className="mt-5 space-y-2.5">
              {[
                { name: 'Rajesh Kumar', role: 'Senior Mason · Site A', rate: '₹850/day', status: 'Present' },
                { name: 'Amit Sharma', role: 'Electrician · Site B', rate: '₹950/day', status: 'Present' },
                { name: 'Deepak Singh', role: 'Welder · Site A', rate: '₹900/day', status: 'Half-Day' },
              ].map((w) => (
                <div
                  key={w.name}
                  className="flex items-center justify-between rounded-2xl border border-border/80 bg-surface-bg px-4 py-2.5 text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-semibold text-navy">{w.name}</div>
                    <div className="text-[11px] text-secondary-text">{w.role}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-navy">{w.rate}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        w.status === 'Present'
                          ? 'bg-success/10 text-success'
                          : 'bg-warning/15 text-warning'
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 2. Large Attendance Card with Concentric Ring (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="md:col-span-5 flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Daily Attendance
                </span>
                <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                  1-Tap Marking
                </span>
              </div>
              <h3 className="mt-3 text-xl font-bold text-navy">
                Present, Half-Day, Absent &amp; Weekly Off
              </h3>
            </div>

            <div className="my-5 flex items-center justify-center">
              <AttendanceRing present={22} halfDay={2} absent={1} size={156} label="Today" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-success/10 py-2 font-semibold text-success">
                22 Present
              </div>
              <div className="rounded-xl bg-warning/15 py-2 font-semibold text-warning">
                2 Half-Day
              </div>
              <div className="rounded-xl bg-danger/10 py-2 font-semibold text-danger">
                1 Absent
              </div>
            </div>
          </motion.div>

          {/* 3. Wide Finance Card (8 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="md:col-span-8 rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
                  <Wallet className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-navy">
                  Wages, advances &amp; clean settlements
                </h3>
                <p className="mt-1.5 text-sm text-secondary-text">
                  Track every salary payout and mid-week advance with automatic balance deduction.
                </p>
              </div>

              <div className="flex-1 space-y-3 rounded-2xl border border-border bg-surface-bg p-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-navy">
                    <span>Earned Wages</span>
                    <span>₹48,200</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-border overflow-hidden">
                    <div className="h-full w-[82%] rounded-full bg-primary" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-navy">
                    <span>Salary Paid</span>
                    <span className="text-success">₹26,000</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-border overflow-hidden">
                    <div className="h-full w-[54%] rounded-full bg-success" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-navy">
                    <span>Advances Given</span>
                    <span className="text-warning">₹3,700</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-border overflow-hidden">
                    <div className="h-full w-[16%] rounded-full bg-warning" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 4. Smaller Expense Card (4 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="md:col-span-4 rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
              <Receipt className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-navy">Site Expenses</h3>
            <p className="mt-1 text-sm text-secondary-text">
              Log materials, fuel, transport &amp; equipment per project.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {['Cement & Steel', 'Generator Fuel', 'Transport', 'Tools'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-surface-bg px-2.5 py-1 text-[11px] font-medium text-navy"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 5. Project Management Card (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="md:col-span-5 rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
              <FolderKanban className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy">Multi-site allocation</h3>
            <p className="mt-1 text-sm text-secondary-text">
              Compare labour cost, expenses, and billing across every site.
            </p>
            <div className="mt-5 space-y-2.5 text-xs">
              {[
                { name: 'Site A · Commercial Tower', count: '12 workers', pct: '85%' },
                { name: 'Site B · Warehouse', count: '8 workers', pct: '64%' },
                { name: 'Site C · Residential Block', count: '5 workers', pct: '45%' },
              ].map((s) => (
                <div key={s.name} className="rounded-xl bg-surface-bg p-3">
                  <div className="flex justify-between font-semibold text-navy">
                    <span>{s.name}</span>
                    <span className="text-primary">{s.count}</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-border overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: s.pct }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 6. Wide Reports Card (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="md:col-span-7 rounded-3xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-elevated"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-light-blue text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-light-blue px-3 py-1 text-xs font-semibold text-primary">
                6 PDF Report Types
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold text-navy">
              Audit-ready statements in one tap
            </h3>
            <p className="mt-1 text-sm text-secondary-text">
              Generate Salary Statements, Attendance Registers, Company Billing, Expense Reports,
              and Profit &amp; Loss summaries.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                'Salary Statement',
                'Attendance Register',
                'Company Billing',
                'Expense Report',
                'Profit & Loss',
                'Financial Summary',
              ].map((doc) => (
                <div
                  key={doc}
                  className="rounded-2xl border border-border bg-surface-bg p-3 text-xs font-semibold text-navy flex items-center gap-2"
                >
                  <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                  <span className="truncate">{doc}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 7. Offline-First Sync Strip (12 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4 }}
            className="md:col-span-12 flex flex-col justify-between gap-4 rounded-3xl border border-primary/15 bg-gradient-to-r from-light-blue via-white to-light-blue p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
                <WifiOff className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy sm:text-lg">
                  Offline-first on every job site
                </h3>
                <p className="text-sm text-secondary-text">
                  Mark attendance and log payments with zero signal — local storage syncs
                  automatically when connectivity returns.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-success/25 bg-white px-4 py-2 text-xs font-semibold text-success shadow-sm sm:self-center shrink-0">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Auto-Sync Ready</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
          </motion.div>
        </div>
      </PageContainer>
    </section>
  );
}
