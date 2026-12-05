'use client';

import React, { useState } from 'react';
import {
  Users,
  CalendarCheck,
  Wallet,
  Building2,
  Receipt,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  FolderKanban,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useDemoStore } from '@/lib/demo-store';
import {
  calculateDashboardTotals,
  calculateWorkerSummary,
  calculateCompanyBillingSummary,
  calculateProjectSummary,
} from '@/lib/calculations';
import { formatINR, formatINRCompact, formatDateDisplay } from '@/lib/formatters';
import { DemoLayout, type DemoTabId } from '@/components/demo/DemoLayout';
import { MetricCard } from '@/components/demo/MetricCard';
import { WorkerDialog } from '@/components/demo/WorkerDialog';
import { WorkerProfile } from '@/components/demo/WorkerProfile';
import { AttendanceCalendar } from '@/components/demo/AttendanceCalendar';
import { PaymentDialog } from '@/components/demo/PaymentDialog';
import { ExpenseDialog } from '@/components/demo/ExpenseDialog';
import { ReceiptDialog } from '@/components/demo/ReceiptDialog';
import { ReportPreview } from '@/components/demo/ReportPreview';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import type { DemoWorker } from '@/types/worker';
import type { DemoExpense } from '@/types/finance';

export default function DemoPage() {
  const {
    projects,
    workers,
    attendance,
    transactions,
    billings,
    receipts,
    expenses,
    selectedDate,
    selectedProjectId,
    setSelectedProjectId,
    deleteExpense,
    resetDemo,
  } = useDemoStore();

  const [activeTab, setActiveTab] = useState<DemoTabId>('overview');

  // Workers state
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerProjectFilter, setWorkerProjectFilter] = useState('all');
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [workerDialogOpen, setWorkerDialogOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<DemoWorker | null>(null);

  // Payment dialog state
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentDefaultWorkerId, setPaymentDefaultWorkerId] = useState<string | undefined>(undefined);
  const [paymentDefaultType, setPaymentDefaultType] = useState<'salary' | 'advance'>('salary');

  // Expense dialog state
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<DemoExpense | null>(null);

  // Receipt dialog state
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [receiptDefaultBillingId, setReceiptDefaultBillingId] = useState<string | undefined>(
    undefined
  );

  const totals = calculateDashboardTotals({
    workers,
    attendance,
    transactions,
    billings,
    receipts,
    expenses,
    activeDate: selectedDate,
  });

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const workerMap = new Map(workers.map((w) => [w.id, w]));

  const chartData = projects.map((p) => {
    const s = calculateProjectSummary({
      projectId: p.id,
      workers,
      attendance,
      transactions,
      billings,
      receipts,
      expenses,
    });
    return {
      name: p.name.split(' — ')[0],
      Billed: Math.round(s.totalBilling),
      Collected: Math.round(s.totalReceived),
      Costs: Math.round(s.labourCost + s.expenses),
    };
  });

  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      !workerSearch.trim() ||
      w.name.toLowerCase().includes(workerSearch.toLowerCase()) ||
      w.code.toLowerCase().includes(workerSearch.toLowerCase()) ||
      w.designation.toLowerCase().includes(workerSearch.toLowerCase());
    const matchesProject =
      workerProjectFilter === 'all' || w.projectId === workerProjectFilter;
    return matchesSearch && matchesProject;
  });

  const activeSelectedWorker = selectedWorkerId
    ? workers.find((w) => w.id === selectedWorkerId) ?? null
    : null;

  const openPaymentForWorker = (workerId?: string, type: 'salary' | 'advance' = 'salary') => {
    setPaymentDefaultWorkerId(workerId);
    setPaymentDefaultType(type);
    setPaymentDialogOpen(true);
  };

  const openReceiptForBilling = (billingId?: string) => {
    setReceiptDefaultBillingId(billingId);
    setReceiptDialogOpen(true);
  };

  const handleResetDemo = () => {
    resetDemo();
    setSelectedWorkerId(null);
    setWorkerSearch('');
    setWorkerProjectFilter('all');
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const selectedProjectSummary = calculateProjectSummary({
    projectId: selectedProject.id,
    workers,
    attendance,
    transactions,
    billings,
    receipts,
    expenses,
  });

  return (
    <div className="min-h-screen bg-[#F7F9FD]">
      <DemoLayout
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== 'workers') setSelectedWorkerId(null);
        }}
        onResetDemo={handleResetDemo}
      >
        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                  Operations Overview
                </h1>
                <p className="text-sm text-[#7B8496]">
                  Live summary for {formatDateDisplay(selectedDate)} across {projects.length} active
                  sites.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab('attendance')}
                >
                  <CalendarCheck className="h-4 w-4" />
                  Mark Attendance
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => openPaymentForWorker(undefined, 'salary')}
                >
                  <Plus className="h-4 w-4" />
                  Record Payment
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <MetricCard
                label="Total Workers"
                value={String(totals.totalWorkers)}
                sublabel={`${totals.presentToday} present · ${totals.halfDayToday} half-day today`}
                icon={<Users className="h-4 w-4" />}
                iconBgClass="bg-[#F2F7FF] text-[#2563EB]"
              />
              <MetricCard
                label="Pending Worker Wages"
                value={formatINRCompact(totals.pendingWorkerWages)}
                sublabel={`Total earned: ${formatINRCompact(totals.totalWagesEarned)}`}
                icon={<Wallet className="h-4 w-4" />}
                iconBgClass="bg-[#173B70]/10 text-[#173B70]"
              />
              <MetricCard
                label="Advance Balance"
                value={formatINRCompact(totals.totalAdvanceBalance)}
                sublabel="Recoverable against worker wages"
                icon={<ArrowUpRight className="h-4 w-4" />}
                iconBgClass="bg-[#E99A27]/15 text-[#E99A27]"
              />
              <MetricCard
                label="Company Billing"
                value={formatINRCompact(totals.totalBilled)}
                sublabel={`Collected: ${formatINRCompact(totals.totalCompanyReceipts)}`}
                icon={<Building2 className="h-4 w-4" />}
                iconBgClass="bg-[#16A36A]/10 text-[#16A36A]"
              />
              <MetricCard
                label="Client Outstanding"
                value={formatINRCompact(totals.companyOutstanding)}
                sublabel="Pending client receivables"
                icon={<Building2 className="h-4 w-4" />}
                iconBgClass="bg-[#DC5252]/10 text-[#DC5252]"
              />
              <MetricCard
                label="Site Expenses"
                value={formatINRCompact(totals.totalExpenses)}
                sublabel="Materials, equipment, transport & fuel"
                icon={<Receipt className="h-4 w-4" />}
                iconBgClass="bg-[#F7F9FD] text-[#7B8496]"
              />
            </div>

            {/* Chart + Quick Activity */}
            <div className="grid gap-6 xl:grid-cols-5">
              <Card className="p-5 xl:col-span-3">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#172033]">
                      Project Financials Comparison
                    </h2>
                    <p className="text-xs text-[#7B8496]">
                      Client billing vs collections and site costs (₹)
                    </p>
                  </div>
                  <Badge variant="blue">Live Demo Chart</Badge>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF5" />
                      <XAxis dataKey="name" tick={{ fill: '#7B8496', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#7B8496', fontSize: 12 }} />
                      <Tooltip
                        formatter={(value: number) => formatINRCompact(value)}
                        contentStyle={{
                          borderRadius: 12,
                          borderColor: '#E8EDF5',
                          fontSize: 12,
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="Billed" fill="#2563EB" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Collected" fill="#16A36A" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Costs" fill="#E99A27" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-5 xl:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#172033]">Recent Transactions</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('wages')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((tx) => {
                    const w = workerMap.get(tx.workerId);
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between rounded-xl border border-[#E8EDF5] bg-[#F7F9FD] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#172033]">
                            {w?.name ?? 'Worker'}
                          </div>
                          <div className="text-xs text-[#7B8496]">
                            {formatDateDisplay(tx.date)} · {tx.method}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-[#172033]">
                            {formatINRCompact(tx.amount)}
                          </div>
                          <Badge variant={tx.type === 'salary' ? 'success' : 'warning'}>
                            {tx.type}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* 2. WORKERS */}
        {activeTab === 'workers' && (
          <div className="space-y-5">
            {activeSelectedWorker ? (
              <WorkerProfile
                worker={activeSelectedWorker}
                onBack={() => setSelectedWorkerId(null)}
                onEdit={(w) => {
                  setEditingWorker(w);
                  setWorkerDialogOpen(true);
                }}
                onPay={(wId) => openPaymentForWorker(wId, 'salary')}
              />
            ) : (
              <>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#172033]">Workers</h1>
                    <p className="text-sm text-[#7B8496]">
                      Add workers, inspect daily rates, or click any worker for their full ledger.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      setEditingWorker(null);
                      setWorkerDialogOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Add Worker
                  </Button>
                </div>

                <Card className="p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2 relative">
                      <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#7B8496]" />
                      <Input
                        placeholder="Search by worker name, code, or trade..."
                        value={workerSearch}
                        onChange={(e) => setWorkerSearch(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Select
                      value={workerProjectFilter}
                      onChange={(e) => setWorkerProjectFilter(e.target.value)}
                      options={[
                        { value: 'all', label: 'All Projects' },
                        ...projects.map((p) => ({ value: p.id, label: p.name })),
                      ]}
                    />
                  </div>
                </Card>

                {filteredWorkers.length === 0 ? (
                  <EmptyState
                    icon={<Users className="h-6 w-6" />}
                    title="No matching workers"
                    description="Try clearing your search filter or add a new sample worker."
                  />
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {filteredWorkers.map((worker) => {
                      const summary = calculateWorkerSummary(worker, attendance, transactions);
                      const project = projectMap.get(worker.projectId);
                      return (
                        <Card
                          key={worker.id}
                          className="p-5 transition-all hover:border-[#4F83E9] hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedWorkerId(worker.id)}
                              className="text-left"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-[#172033] hover:text-[#2563EB]">
                                  {worker.name}
                                </h3>
                                <span className="rounded bg-[#F2F7FF] px-1.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                                  {worker.code}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[#7B8496]">
                                {worker.designation} · {project?.name ?? 'Unassigned'}
                              </p>
                            </button>

                            <Badge variant={worker.status === 'active' ? 'success' : 'neutral'}>
                              {worker.status}
                            </Badge>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F7F9FD] p-3 text-xs">
                            <div>
                              <div className="text-[#7B8496]">Daily Wage</div>
                              <div className="mt-0.5 font-bold text-[#172033]">
                                {formatINRCompact(worker.perDayWage)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#7B8496]">Earned</div>
                              <div className="mt-0.5 font-bold text-[#16A36A]">
                                {formatINRCompact(summary.totalEarnings)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#7B8496]">Pending</div>
                              <div className="mt-0.5 font-bold text-[#173B70]">
                                {formatINRCompact(summary.remainingWages)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedWorkerId(worker.id)}
                              className="text-xs font-semibold text-[#2563EB] hover:underline"
                            >
                              Open Ledger →
                            </button>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  setEditingWorker(worker);
                                  setWorkerDialogOpen(true);
                                }}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                onClick={() => openPaymentForWorker(worker.id, 'salary')}
                              >
                                Pay
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* 3. ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                Daily Attendance
              </h1>
              <p className="text-sm text-[#7B8496]">
                Mark Present, Half-Day, Absent, or Weekly Off — wages recalculate automatically.
              </p>
            </div>
            <AttendanceCalendar />
          </div>
        )}

        {/* 4. WAGES & ADVANCES */}
        {activeTab === 'wages' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                  Wages & Advances
                </h1>
                <p className="text-sm text-[#7B8496]">
                  Track payable wages, salary payouts, and advances across your workforce.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => openPaymentForWorker(undefined, 'advance')}
                >
                  Give Advance
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => openPaymentForWorker(undefined, 'salary')}
                >
                  <Plus className="h-4 w-4" />
                  Pay Salary
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                      <th className="px-4 py-3">Worker</th>
                      <th className="px-4 py-3 text-right">Units</th>
                      <th className="px-4 py-3 text-right">Total Earned</th>
                      <th className="px-4 py-3 text-right">Salary Paid</th>
                      <th className="px-4 py-3 text-right">Advances</th>
                      <th className="px-4 py-3 text-right">Net Pending</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF5]">
                    {workers.map((w) => {
                      const s = calculateWorkerSummary(w, attendance, transactions);
                      return (
                        <tr key={w.id} className="hover:bg-[#F7F9FD]">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#172033]">{w.name}</div>
                            <div className="text-xs text-[#7B8496]">
                              {w.code} · {formatINRCompact(w.perDayWage)}/day
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">{s.payableUnits}</td>
                          <td className="px-4 py-3 text-right font-medium">
                            {formatINR(s.totalEarnings)}
                          </td>
                          <td className="px-4 py-3 text-right text-[#16A36A]">
                            {formatINR(s.salaryPaid)}
                          </td>
                          <td className="px-4 py-3 text-right text-[#E99A27]">
                            {formatINR(s.advancesTaken)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#173B70]">
                            {formatINR(s.remainingWages)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => openPaymentForWorker(w.id, 'salary')}
                            >
                              Pay
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-base font-bold text-[#172033]">Payment Ledger</h2>
              <div className="divide-y divide-[#E8EDF5]">
                {transactions.map((tx) => {
                  const w = workerMap.get(tx.workerId);
                  return (
                    <div
                      key={tx.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[#172033]">
                          {w?.name ?? 'Worker'}
                        </span>{' '}
                        <Badge variant={tx.type === 'salary' ? 'success' : 'warning'}>
                          {tx.type}
                        </Badge>
                        <div className="mt-0.5 text-xs text-[#7B8496]">
                          {formatDateDisplay(tx.date)} · {tx.method}
                          {tx.notes ? ` · ${tx.notes}` : ''}
                        </div>
                      </div>
                      <div className="font-bold text-[#172033]">{formatINR(tx.amount)}</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {/* 5. COMPANY BILLING */}
        {activeTab === 'billing' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                  Company Billing & Receipts
                </h1>
                <p className="text-sm text-[#7B8496]">
                  Monitor client invoices, record incoming receipts, and track outstanding dues.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={() => openReceiptForBilling(billings[0]?.id)}
              >
                <Plus className="h-4 w-4" />
                Record Receipt
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <MetricCard
                label="Total Billed"
                value={formatINRCompact(totals.totalBilled)}
                icon={<Building2 className="h-4 w-4" />}
                iconBgClass="bg-[#F2F7FF] text-[#2563EB]"
              />
              <MetricCard
                label="Receipts Collected"
                value={formatINRCompact(totals.totalCompanyReceipts)}
                icon={<Building2 className="h-4 w-4" />}
                iconBgClass="bg-[#16A36A]/10 text-[#16A36A]"
              />
              <MetricCard
                label="Outstanding Dues"
                value={formatINRCompact(totals.companyOutstanding)}
                icon={<Building2 className="h-4 w-4" />}
                iconBgClass="bg-[#DC5252]/10 text-[#DC5252]"
              />
            </div>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                      <th className="px-4 py-3">Invoice</th>
                      <th className="px-4 py-3">Client & Site</th>
                      <th className="px-4 py-3 text-right">Billed</th>
                      <th className="px-4 py-3 text-right">Received</th>
                      <th className="px-4 py-3 text-right">Outstanding</th>
                      <th className="px-4 py-3 text-right">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF5]">
                    {billings.map((b) => {
                      const s = calculateCompanyBillingSummary(b, receipts);
                      const p = projectMap.get(b.projectId);
                      return (
                        <tr key={b.id} className="hover:bg-[#F7F9FD]">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#172033]">{b.billingNumber}</div>
                            <div className="text-xs text-[#7B8496]">
                              {formatDateDisplay(b.billingDate)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-[#172033]">{b.companyName}</div>
                            <div className="text-xs text-[#7B8496]">{p?.name}</div>
                          </td>
                          <td className="px-4 py-3 text-right">{formatINR(b.billingAmount)}</td>
                          <td className="px-4 py-3 text-right text-[#16A36A]">
                            {formatINR(s.received)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#DC5252]">
                            {formatINR(s.outstanding)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Badge
                              variant={
                                s.status === 'paid'
                                  ? 'success'
                                  : s.status === 'partial'
                                    ? 'warning'
                                    : 'danger'
                              }
                            >
                              {s.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={s.outstanding <= 0}
                              onClick={() => openReceiptForBilling(b.id)}
                            >
                              Receive
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* 6. EXPENSES */}
        {activeTab === 'expenses' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#172033]">Site Expenses</h1>
                <p className="text-sm text-[#7B8496]">
                  Log materials, equipment hire, transport, and fuel per site.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setEditingExpense(null);
                  setExpenseDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Expense
              </Button>
            </div>

            {expenses.length === 0 ? (
              <EmptyState
                icon={<Receipt className="h-6 w-6" />}
                title="No expenses recorded"
                description="Add a site expense to see project cost calculations update."
              />
            ) : (
              <Card className="overflow-hidden">
                <div className="divide-y divide-[#E8EDF5]">
                  {expenses.map((exp) => {
                    const project = projectMap.get(exp.projectId);
                    return (
                      <div
                        key={exp.id}
                        className="flex flex-col justify-between gap-3 p-4 hover:bg-[#F7F9FD] sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#172033]">{exp.title}</span>
                            <Badge variant="neutral">{exp.category}</Badge>
                          </div>
                          <div className="mt-1 text-xs text-[#7B8496]">
                            {formatDateDisplay(exp.date)} · {project?.name ?? 'General'} ·{' '}
                            {exp.method}
                            {exp.notes ? ` · ${exp.notes}` : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-[#172033]">
                            {formatINR(exp.amount)}
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setEditingExpense(exp);
                              setExpenseDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => deleteExpense(exp.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* 7. PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                Projects & Sites
              </h1>
              <p className="text-sm text-[#7B8496]">
                Switch between Site A, Site B, and Site C to inspect site-level workforce and P&L.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {projects.map((p) => {
                const isSelected = p.id === selectedProject.id;
                const s = calculateProjectSummary({
                  projectId: p.id,
                  workers,
                  attendance,
                  transactions,
                  billings,
                  receipts,
                  expenses,
                });
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`rounded-2xl border p-5 text-left transition-all ${
                      isSelected
                        ? 'border-[#2563EB] bg-white shadow-md ring-2 ring-[#2563EB]/15'
                        : 'border-[#E8EDF5] bg-white hover:border-[#4F83E9]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F7FF] text-[#2563EB]">
                        <FolderKanban className="h-4 w-4" />
                      </div>
                      <Badge variant={p.status === 'active' ? 'success' : 'neutral'}>
                        {p.status}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#172033]">{p.name}</h3>
                    <div className="mt-1 flex items-center gap-1 text-xs text-[#7B8496]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{p.location}</span>
                    </div>
                    <div className="mt-4 flex justify-between border-t border-[#E8EDF5] pt-3 text-xs">
                      <span className="text-[#7B8496]">{s.workerCount} workers</span>
                      <span className="font-semibold text-[#173B70]">
                        Billed: {formatINRCompact(s.totalBilling)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Project Detail */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-2 border-b border-[#E8EDF5] pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#172033]">{selectedProject.name}</h2>
                  <p className="text-xs text-[#7B8496]">
                    Client: {selectedProject.clientName} · Location: {selectedProject.location}
                  </p>
                </div>
                <Badge variant="blue">{selectedProjectSummary.workerCount} Assigned Workers</Badge>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-[#F7F9FD] p-3.5">
                  <div className="text-xs text-[#7B8496]">Labour Cost</div>
                  <div className="mt-1 text-lg font-bold text-[#172033]">
                    {formatINRCompact(selectedProjectSummary.labourCost)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F9FD] p-3.5">
                  <div className="text-xs text-[#7B8496]">Site Expenses</div>
                  <div className="mt-1 text-lg font-bold text-[#172033]">
                    {formatINRCompact(selectedProjectSummary.expenses)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F9FD] p-3.5">
                  <div className="text-xs text-[#7B8496]">Client Received</div>
                  <div className="mt-1 text-lg font-bold text-[#16A36A]">
                    {formatINRCompact(selectedProjectSummary.totalReceived)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F9FD] p-3.5">
                  <div className="text-xs text-[#7B8496]">Client Outstanding</div>
                  <div className="mt-1 text-lg font-bold text-[#DC5252]">
                    {formatINRCompact(selectedProjectSummary.outstandingBalance)}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 8. REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
                Financial Reports
              </h1>
              <p className="text-sm text-[#7B8496]">
                Preview all 6 Niyojan report formats live from your current browser demo data.
              </p>
            </div>
            <ReportPreview />
          </div>
        )}
      </DemoLayout>

      {/* Dialogs */}
      <WorkerDialog
        open={workerDialogOpen}
        onClose={() => {
          setWorkerDialogOpen(false);
          setEditingWorker(null);
        }}
        editingWorker={editingWorker}
      />

      <PaymentDialog
        open={paymentDialogOpen}
        onClose={() => setPaymentDialogOpen(false)}
        defaultWorkerId={paymentDefaultWorkerId}
        defaultType={paymentDefaultType}
      />

      <ExpenseDialog
        open={expenseDialogOpen}
        onClose={() => {
          setExpenseDialogOpen(false);
          setEditingExpense(null);
        }}
        editingExpense={editingExpense}
      />

      <ReceiptDialog
        open={receiptDialogOpen}
        onClose={() => setReceiptDialogOpen(false)}
        defaultBillingId={receiptDefaultBillingId}
      />
    </div>
  );
}
