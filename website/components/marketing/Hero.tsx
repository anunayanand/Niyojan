'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Download,
  ArrowRight,
  LayoutDashboard,
  Users,
  CalendarCheck,
  Wallet,
  Building2,
  Receipt,
  FileText,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';

const HERO_ATTENDANCE = [
  { name: 'Rajesh Kumar', role: 'Mason', site: 'Site A', status: 'Present', tone: 'text-success bg-success/10' },
  { name: 'Amit Sharma', role: 'Electrician', site: 'Site B', status: 'Present', tone: 'text-success bg-success/10' },
  { name: 'Suresh Pal', role: 'Helper', site: 'Site A', status: 'Half-Day', tone: 'text-warning bg-warning/15' },
  { name: 'Deepak Singh', role: 'Welder', site: 'Site C', status: 'Present', tone: 'text-success bg-success/10' },
  { name: 'Mohan Lal', role: 'Carpenter', site: 'Site B', status: 'Absent', tone: 'text-danger bg-danger/10' },
];

const HERO_TRANSACTIONS = [
  { title: 'Salary Payout · Rajesh Kumar', meta: 'UPI · Today', amount: '₹2,500' },
  { title: 'Advance · Deepak Singh', meta: 'Cash · Yesterday', amount: '₹1,000' },
  { title: 'Receipt · Apex Infra (Site A)', meta: 'Bank · 03 Dec', amount: '+₹1,20,000', positive: true },
];

export function Hero() {
  return (
    <section className="paper-surface border-b border-border pt-24 pb-14 sm:pt-28 sm:pb-16 lg:pt-28 lg:pb-20">
      <PageContainer>
        {/* Clean Unified Sans-Serif Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="max-w-3xl"
        >
          <p className="text-xs font-semibold tracking-wide text-primary">
            Niyojan · Workforce &amp; Financial Operations
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            The work behind every project,{' '}
            <span className="text-primary">finally in one place.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary-text sm:text-lg">
            Track daily attendance, calculate worker wages and advances, bill client companies,
            and monitor site expenses without spreadsheets.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/download/"
              className="clay-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Download Niyojan</span>
            </Link>
            <Link
              href="/demo/"
              className="clay-btn-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold"
            >
              <span>Explore interactive demo</span>
              <ArrowRight className="h-4 w-4 text-primary" />
            </Link>
          </div>
        </motion.div>

        {/* Realistic Product Interface Anchor (Desktop & Tablet) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="mt-10 hidden md:block"
        >
          <div className="clay-card overflow-hidden">
            {/* App Top Bar */}
            <div className="flex items-center justify-between border-b border-border bg-surface-bg/70 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                </div>
                <span className="ml-2 text-xs font-semibold text-navy">
                  Niyojan Workspace — Business Overview
                </span>
              </div>
              <span className="text-[11px] font-medium text-secondary-text">
                Illustrative sample data · 05 Dec 2026
              </span>
            </div>

            <div className="grid grid-cols-12">
              {/* Realistic App Sidebar Rail */}
              <div className="col-span-3 border-r border-border bg-surface-bg/40 p-4 lg:col-span-2">
                <div className="space-y-1 text-xs">
                  {[
                    { label: 'Overview', icon: LayoutDashboard, active: true },
                    { label: 'Workers', icon: Users },
                    { label: 'Attendance', icon: CalendarCheck },
                    { label: 'Wages', icon: Wallet },
                    { label: 'Billing', icon: Building2 },
                    { label: 'Expenses', icon: Receipt },
                    { label: 'Reports', icon: FileText },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium ${
                          item.active
                            ? 'bg-light-blue text-primary font-semibold'
                            : 'text-secondary-text'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Main Workspace Content */}
              <div className="col-span-9 p-6 lg:col-span-10">
                {/* 4-Column Hairline KPI Strip */}
                <div className="grid grid-cols-4 divide-x divide-border rounded-xl border border-border bg-white">
                  <div className="p-4">
                    <div className="text-[11px] font-medium text-secondary-text">
                      Total Workforce
                    </div>
                    <div className="mt-1 text-2xl font-bold tabular-nums text-navy">25</div>
                    <div className="mt-0.5 text-[11px] text-secondary-text">Across 3 active sites</div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-medium text-secondary-text">
                      Present Today
                    </div>
                    <div className="mt-1 text-2xl font-bold tabular-nums text-success">22 / 25</div>
                    <div className="mt-0.5 text-[11px] text-secondary-text">2 half-day · 1 absent</div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-medium text-secondary-text">
                      Active Projects
                    </div>
                    <div className="mt-1 text-2xl font-bold tabular-nums text-navy">3 Sites</div>
                    <div className="mt-0.5 text-[11px] text-secondary-text">Site A, Site B, Site C</div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-medium text-secondary-text">
                      Pending Worker Wages
                    </div>
                    <div className="mt-1 text-2xl font-bold tabular-nums text-primary">₹18,500</div>
                    <div className="mt-0.5 text-[11px] text-secondary-text">After advances</div>
                  </div>
                </div>

                {/* Two-Column Realistic Workspace Tables */}
                <div className="mt-5 grid gap-5 lg:grid-cols-12">
                  {/* Left: Attendance Activity */}
                  <div className="lg:col-span-7 rounded-xl border border-border">
                    <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                      <span className="text-xs font-semibold text-navy">
                        Today&apos;s Attendance Activity
                      </span>
                      <span className="text-[11px] text-secondary-text">05 Dec 2026</span>
                    </div>
                    <div className="divide-y divide-border text-xs">
                      {HERO_ATTENDANCE.map((row) => (
                        <div
                          key={row.name}
                          className="flex items-center justify-between px-4 py-2.5"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-navy">{row.name}</span>
                            <span className="text-secondary-text">
                              {row.role} · {row.site}
                            </span>
                          </div>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${row.tone}`}
                          >
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Recent Transactions */}
                  <div className="lg:col-span-5 rounded-xl border border-border flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                        <span className="text-xs font-semibold text-navy">
                          Recent Transactions
                        </span>
                        <span className="text-[11px] text-primary font-medium">Ledger</span>
                      </div>
                      <div className="divide-y divide-border text-xs">
                        {HERO_TRANSACTIONS.map((tx) => (
                          <div
                            key={tx.title}
                            className="flex items-center justify-between px-4 py-3"
                          >
                            <div>
                              <div className="font-semibold text-navy">{tx.title}</div>
                              <div className="text-[11px] text-secondary-text">{tx.meta}</div>
                            </div>
                            <span
                              className={`font-bold tabular-nums ${
                                tx.positive ? 'text-success' : 'text-navy'
                              }`}
                            >
                              {tx.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-border bg-surface-bg/60 px-4 py-2.5 flex items-center justify-between text-[11px]">
                      <span className="text-secondary-text">Client Outstanding</span>
                      <span className="font-bold tabular-nums text-navy">₹1,45,000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Dedicated Mobile Preview (< md) */}
        <div className="mt-8 md:hidden">
          <div className="clay-card overflow-hidden p-4">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold text-navy">Niyojan Mobile Overview</span>
              <span className="rounded-full bg-light-blue px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                05 Dec
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="clay-inset p-3.5">
                <div className="text-[11px] text-secondary-text">Present Today</div>
                <div className="mt-0.5 text-xl font-bold tabular-nums text-success">22 / 25</div>
              </div>
              <div className="clay-inset p-3.5">
                <div className="text-[11px] text-secondary-text">Pending Wages</div>
                <div className="mt-0.5 text-xl font-bold tabular-nums text-primary">₹18,500</div>
              </div>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              {HERO_ATTENDANCE.slice(0, 3).map((row) => (
                <div
                  key={row.name}
                  className="clay-card-soft flex items-center justify-between px-3.5 py-2.5"
                >
                  <div>
                    <div className="font-semibold text-navy">{row.name}</div>
                    <div className="text-[11px] text-secondary-text">
                      {row.role} · {row.site}
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${row.tone}`}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
