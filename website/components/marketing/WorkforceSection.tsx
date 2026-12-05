'use client';

import React from 'react';
import { PageContainer } from '@/components/layout/PageContainer';

const MATRIX_ROWS = [
  { name: 'Rajesh Kumar', role: 'Mason · ₹850/d', days: ['P', 'P', 'P', 'H', 'P'] },
  { name: 'Amit Sharma', role: 'Electrician · ₹950/d', days: ['P', 'P', 'P', 'P', 'P'] },
  { name: 'Suresh Pal', role: 'Helper · ₹600/d', days: ['P', 'H', 'P', 'A', 'H'] },
  { name: 'Deepak Singh', role: 'Welder · ₹900/d', days: ['P', 'P', 'WO', 'P', 'P'] },
  { name: 'Mohan Lal', role: 'Carpenter · ₹800/d', days: ['P', 'P', 'P', 'P', 'A'] },
];

const DATES = ['01 Dec', '02 Dec', '03 Dec', '04 Dec', '05 Dec'];

export function WorkforceSection() {
  return (
    <section className="bg-surface-bg py-20 sm:py-24 border-b border-border">
      <PageContainer>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Editorial Copy + 3-Step Offline Sequence */}
          <div className="lg:col-span-5 min-w-0 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-primary">
                Workforce &amp; Offline Attendance
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                Built for sites with zero signal.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-secondary-text">
                Site supervisors cannot wait for network bars at 8:00 AM. Niyojan records
                attendance locally and reconciles automatically.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  step: '01',
                  title: 'Mark attendance on site',
                  body: 'Tap Present, Half-Day, Absent, or Weekly Off — even in airplane mode.',
                },
                {
                  step: '02',
                  title: 'Saved locally in SQLite',
                  body: 'Every entry is persisted on the device immediately with zero data loss.',
                },
                {
                  step: '03',
                  title: 'Automatic background sync',
                  body: 'When connectivity returns, queued entries sync and update wage ledgers.',
                },
              ].map((item) => (
                <div key={item.step} className="clay-card flex gap-4 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-light-blue text-xs font-bold tabular-nums text-primary">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-navy">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-secondary-text">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Mobile Cards (< sm) + Desktop Matrix (sm+) */}
          <div className="lg:col-span-7 min-w-0">
            {/* Mobile Dedicated Cards */}
            <div className="space-y-3 sm:hidden">
              {MATRIX_ROWS.map((row) => (
                <div key={row.name} className="clay-card p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-navy">{row.name}</div>
                      <div className="text-xs text-secondary-text">{row.role}</div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1.5 text-center">
                    {row.days.map((st, idx) => (
                      <div key={idx} className="clay-inset py-1.5 px-1">
                        <div className="text-[9px] text-secondary-text">{DATES[idx]}</div>
                        <div
                          className={`mt-0.5 text-xs font-bold ${
                            st === 'P'
                              ? 'text-success'
                              : st === 'H'
                                ? 'text-warning'
                                : st === 'A'
                                  ? 'text-danger'
                                  : 'text-secondary-text'
                          }`}
                        >
                          {st}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop & Tablet Attendance Matrix */}
            <div className="hidden sm:block clay-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-surface-bg/70 px-5 py-3.5">
                <div>
                  <div className="text-xs font-bold text-navy">
                    Workforce Attendance Register
                  </div>
                  <div className="text-[11px] text-secondary-text">
                    01 Dec – 05 Dec 2026 · Illustrative sample
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-medium text-secondary-text">
                  <span>
                    <strong className="text-success">P</strong> Present
                  </span>
                  <span>
                    <strong className="text-warning">H</strong> Half
                  </span>
                  <span>
                    <strong className="text-danger">A</strong> Absent
                  </span>
                  <span>
                    <strong className="text-navy">WO</strong> Off
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-white text-[11px] font-semibold text-secondary-text">
                    <tr>
                      <th className="px-5 py-3">Worker</th>
                      {DATES.map((d) => (
                        <th key={d} className="px-2 py-3 text-center">
                          {d}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {MATRIX_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-navy">{row.name}</div>
                          <div className="text-[11px] text-secondary-text">{row.role}</div>
                        </td>
                        {row.days.map((st, idx) => (
                          <td key={idx} className="px-2 py-3 text-center">
                            <span
                              className={`inline-flex h-7 w-8 items-center justify-center rounded-lg text-[11px] font-bold ${
                                st === 'P'
                                  ? 'bg-success/10 text-success'
                                  : st === 'H'
                                    ? 'bg-warning/15 text-warning'
                                    : st === 'A'
                                      ? 'bg-danger/10 text-danger'
                                      : 'bg-surface-bg text-secondary-text'
                              }`}
                            >
                              {st}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
