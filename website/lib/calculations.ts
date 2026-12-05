import type { DemoWorker } from '@/types/worker';
import type { DemoAttendanceRecord, AttendanceStatus } from '@/types/attendance';
import type { DemoWorkerTransaction, DemoExpense } from '@/types/finance';
import type { DemoCompanyBilling, DemoCompanyReceipt } from '@/types/company';

export function getAttendanceFraction(status: AttendanceStatus): number {
  switch (status) {
    case 'present':
      return 1;
    case 'half_day':
      return 0.5;
    case 'absent':
    case 'weekly_off':
    default:
      return 0;
  }
}

export interface WorkerFinanceSummary {
  presentDays: number;
  halfDays: number;
  absentDays: number;
  weeklyOffDays: number;
  payableUnits: number;
  totalEarnings: number;
  salaryPaid: number;
  advancesTaken: number;
  totalPayments: number;
  remainingWages: number;
  advanceBalance: number;
}

export function calculateWorkerSummary(
  worker: DemoWorker,
  attendance: DemoAttendanceRecord[],
  transactions: DemoWorkerTransaction[]
): WorkerFinanceSummary {
  const workerAtt = attendance.filter((a) => a.workerId === worker.id);
  let presentDays = 0;
  let halfDays = 0;
  let absentDays = 0;
  let weeklyOffDays = 0;
  let payableUnits = 0;

  for (const rec of workerAtt) {
    if (rec.status === 'present') presentDays += 1;
    else if (rec.status === 'half_day') halfDays += 1;
    else if (rec.status === 'absent') absentDays += 1;
    else if (rec.status === 'weekly_off') weeklyOffDays += 1;

    payableUnits += getAttendanceFraction(rec.status);
  }

  const totalEarnings = Math.round(payableUnits * worker.perDayWage);

  const workerTx = transactions.filter((t) => t.workerId === worker.id);
  const salaryPaid = workerTx
    .filter((t) => t.type === 'salary')
    .reduce((sum, t) => sum + t.amount, 0);
  const advancesTaken = workerTx
    .filter((t) => t.type === 'advance')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPayments = salaryPaid + advancesTaken;
  const remainingWages = Math.max(0, totalEarnings - totalPayments);
  const advanceBalance = Math.max(0, totalPayments - totalEarnings);

  return {
    presentDays,
    halfDays,
    absentDays,
    weeklyOffDays,
    payableUnits,
    totalEarnings,
    salaryPaid,
    advancesTaken,
    totalPayments,
    remainingWages,
    advanceBalance,
  };
}

export function calculateCompanyBillingSummary(
  billing: DemoCompanyBilling,
  receipts: DemoCompanyReceipt[]
) {
  const received = receipts
    .filter((r) => r.billingId === billing.id)
    .reduce((sum, r) => sum + r.amount, 0);
  const outstanding = Math.max(0, billing.billingAmount - received);
  return {
    received,
    outstanding,
    status: outstanding === 0 ? 'Paid' : received > 0 ? 'Partially Paid' : 'Pending',
  };
}

export function calculateDashboardTotals(params: {
  workers: DemoWorker[];
  attendance: DemoAttendanceRecord[];
  transactions: DemoWorkerTransaction[];
  billings: DemoCompanyBilling[];
  receipts: DemoCompanyReceipt[];
  expenses: DemoExpense[];
  activeDate: string;
}) {
  const { workers, attendance, transactions, billings, receipts, expenses, activeDate } = params;

  const activeWorkers = workers.filter((w) => w.status === 'active');
  const dateAttendance = attendance.filter((a) => a.date === activeDate);
  const presentToday = dateAttendance.filter((a) => a.status === 'present').length;
  const halfDayToday = dateAttendance.filter((a) => a.status === 'half_day').length;
  const absentToday = dateAttendance.filter((a) => a.status === 'absent').length;

  let totalWagesEarned = 0;
  let pendingWorkerWages = 0;
  let totalAdvanceBalance = 0;

  for (const w of workers) {
    const summary = calculateWorkerSummary(w, attendance, transactions);
    totalWagesEarned += summary.totalEarnings;
    pendingWorkerWages += summary.remainingWages;
    totalAdvanceBalance += summary.advanceBalance;
  }

  const totalBilled = billings.reduce((sum, b) => sum + b.billingAmount, 0);
  const totalCompanyReceipts = receipts.reduce((sum, r) => sum + r.amount, 0);
  const companyOutstanding = Math.max(0, totalBilled - totalCompanyReceipts);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    totalWorkers: activeWorkers.length,
    presentToday,
    halfDayToday,
    absentToday,
    totalWagesEarned,
    pendingWorkerWages,
    totalAdvanceBalance,
    totalBilled,
    totalCompanyReceipts,
    companyOutstanding,
    totalExpenses,
  };
}

export function calculateProjectSummary(params: {
  projectId: string;
  workers: DemoWorker[];
  attendance: DemoAttendanceRecord[];
  transactions: DemoWorkerTransaction[];
  billings: DemoCompanyBilling[];
  receipts: DemoCompanyReceipt[];
  expenses: DemoExpense[];
}) {
  const { projectId, workers, attendance, transactions, billings, receipts, expenses } = params;
  const projectWorkers = workers.filter((w) => w.projectId === projectId);
  const projectAtt = attendance.filter((a) =>
    projectWorkers.some((w) => w.id === a.workerId)
  );

  const labourCost = projectWorkers.reduce(
    (sum, w) => sum + calculateWorkerSummary(w, attendance, transactions).totalEarnings,
    0
  );
  const projectExpenses = expenses
    .filter((e) => e.projectId === projectId)
    .reduce((sum, e) => sum + e.amount, 0);

  const projectBillings = billings.filter((b) => b.projectId === projectId);
  const totalBilling = projectBillings.reduce((sum, b) => sum + b.billingAmount, 0);
  const totalReceived = projectBillings.reduce(
    (sum, b) => sum + calculateCompanyBillingSummary(b, receipts).received,
    0
  );
  const outstandingBalance = Math.max(0, totalBilling - totalReceived);

  return {
    workerCount: projectWorkers.length,
    attendanceCount: projectAtt.filter((a) => a.status === 'present' || a.status === 'half_day').length,
    labourCost,
    expenses: projectExpenses,
    totalBilling,
    totalReceived,
    outstandingBalance,
  };
}
