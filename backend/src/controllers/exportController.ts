import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import {
  Worker,
  Designation,
  Attendance,
  WorkerTransaction,
  BillingPeriod,
  CompanyPayment,
  Expense,
} from '../models';
import { FinancialEngine } from '../services/financialEngine';

export class ExportController {
  static async exportExcel(req: Request, res: Response): Promise<void> {
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Niyojan Workforce System';
      workbook.created = new Date();

      // 1. Worker Details Sheet
      const workerSheet = workbook.addWorksheet('Worker Details');
      workerSheet.columns = [
        { header: 'Worker Code', key: 'workerCode', width: 15 },
        { header: 'Full Name', key: 'name', width: 25 },
        { header: 'Phone', key: 'phone', width: 18 },
        { header: 'Designation', key: 'designation', width: 20 },
        { header: 'Joining Date', key: 'joiningDate', width: 15 },
        { header: 'Company Daily Rate (INR)', key: 'companyRate', width: 25 },
        { header: 'Worker Daily Wage (INR)', key: 'workerWage', width: 25 },
        { header: 'Status', key: 'status', width: 12 },
      ];
      const workers = await Worker.find().populate('designationId', 'name');
      for (const w of workers) {
        workerSheet.addRow({
          workerCode: w.workerCode,
          name: w.name,
          phone: w.phone,
          designation: (w.designationId as any)?.name || 'N/A',
          joiningDate: w.joiningDate ? w.joiningDate.toISOString().split('T')[0] : '',
          companyRate: (w.companyDailyRatePaise / 100).toFixed(2),
          workerWage: (w.workerDailyWagePaise / 100).toFixed(2),
          status: w.isActive ? 'Active' : 'Inactive',
        });
      }

      // 2. Designations Sheet
      const desSheet = workbook.addWorksheet('Designations');
      desSheet.columns = [
        { header: 'Designation Name', key: 'name', width: 25 },
        { header: 'Default Company Rate (INR)', key: 'companyRate', width: 25 },
        { header: 'Default Worker Wage (INR)', key: 'workerWage', width: 25 },
        { header: 'Description', key: 'desc', width: 30 },
        { header: 'Status', key: 'status', width: 12 },
      ];
      const designations = await Designation.find();
      for (const d of designations) {
        desSheet.addRow({
          name: d.name,
          companyRate: (d.defaultCompanyDailyRatePaise / 100).toFixed(2),
          workerWage: (d.defaultWorkerDailyWagePaise / 100).toFixed(2),
          desc: d.description || '',
          status: d.isActive ? 'Active' : 'Inactive',
        });
      }

      // 3. Attendance Sheet
      const attSheet = workbook.addWorksheet('Attendance');
      attSheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Worker Code', key: 'workerCode', width: 15 },
        { header: 'Worker Name', key: 'name', width: 25 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Fraction', key: 'fraction', width: 12 },
        { header: 'Company Amount (INR)', key: 'companyAmount', width: 22 },
        { header: 'Worker Wage (INR)', key: 'workerWage', width: 20 },
        { header: 'Notes', key: 'notes', width: 25 },
      ];
      const attendance = await Attendance.find().populate('workerId', 'name workerCode').sort({ date: -1 });
      for (const a of attendance) {
        const w = a.workerId as any;
        attSheet.addRow({
          date: a.date,
          workerCode: w ? w.workerCode : 'N/A',
          name: w ? w.name : 'N/A',
          status: a.status,
          fraction: a.attendanceFraction,
          companyAmount: (a.companyAmountPaise / 100).toFixed(2),
          workerWage: (a.workerWagePaise / 100).toFixed(2),
          notes: a.notes || '',
        });
      }

      // 4. Worker Earnings Sheet
      const earnSheet = workbook.addWorksheet('Worker Earnings');
      earnSheet.columns = [
        { header: 'Worker Code', key: 'workerCode', width: 15 },
        { header: 'Worker Name', key: 'name', width: 25 },
        { header: 'Total Earned Wages (INR)', key: 'earned', width: 25 },
        { header: 'Salary Paid (INR)', key: 'salaryPaid', width: 20 },
        { header: 'Advances (INR)', key: 'advances', width: 18 },
        { header: 'Total Received (INR)', key: 'received', width: 20 },
        { header: 'Remaining Wages (INR)', key: 'remaining', width: 22 },
        { header: 'Advance Balance (INR)', key: 'advBalance', width: 22 },
      ];
      for (const w of workers) {
        const summary = await FinancialEngine.getWorkerFinancialSummary(w._id.toString());
        earnSheet.addRow({
          workerCode: w.workerCode,
          name: w.name,
          earned: (summary.totalEarnedWagesPaise / 100).toFixed(2),
          salaryPaid: (summary.totalSalaryPaidPaise / 100).toFixed(2),
          advances: (summary.totalAdvancesPaise / 100).toFixed(2),
          received: (summary.totalReceivedPaise / 100).toFixed(2),
          remaining: (summary.remainingWagesPaise / 100).toFixed(2),
          advBalance: (summary.advanceBalancePaise / 100).toFixed(2),
        });
      }

      // 5. Worker Payments Sheet
      const paySheet = workbook.addWorksheet('Worker Payments');
      paySheet.columns = [
        { header: 'Payment Date', key: 'date', width: 15 },
        { header: 'Worker Code', key: 'workerCode', width: 15 },
        { header: 'Worker Name', key: 'name', width: 25 },
        { header: 'Type', key: 'type', width: 18 },
        { header: 'Amount (INR)', key: 'amount', width: 18 },
        { header: 'Method', key: 'method', width: 15 },
        { header: 'Reference', key: 'reference', width: 25 },
        { header: 'Notes', key: 'notes', width: 25 },
      ];
      const transactions = await WorkerTransaction.find().populate('workerId', 'name workerCode').sort({ paymentDate: -1 });
      for (const tx of transactions) {
        const w = tx.workerId as any;
        paySheet.addRow({
          date: tx.paymentDate ? tx.paymentDate.toISOString().split('T')[0] : '',
          workerCode: w ? w.workerCode : 'N/A',
          name: w ? w.name : 'N/A',
          type: tx.type,
          amount: (tx.amountPaise / 100).toFixed(2),
          method: tx.paymentMethod,
          reference: tx.transactionReference || '',
          notes: tx.notes || '',
        });
      }

      // 6. Worker Advances Sheet
      const advSheet = workbook.addWorksheet('Worker Advances');
      advSheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Worker Code', key: 'workerCode', width: 15 },
        { header: 'Worker Name', key: 'name', width: 25 },
        { header: 'Advance Amount (INR)', key: 'amount', width: 22 },
        { header: 'Method', key: 'method', width: 15 },
        { header: 'Reference', key: 'reference', width: 25 },
      ];
      const advances = transactions.filter((t) => t.type === 'advance');
      for (const a of advances) {
        const w = a.workerId as any;
        advSheet.addRow({
          date: a.paymentDate ? a.paymentDate.toISOString().split('T')[0] : '',
          workerCode: w ? w.workerCode : 'N/A',
          name: w ? w.name : 'N/A',
          amount: (a.amountPaise / 100).toFixed(2),
          method: a.paymentMethod,
          reference: a.transactionReference || '',
        });
      }

      // 7. Company Billing Sheet
      const billSheet = workbook.addWorksheet('Company Billing');
      billSheet.columns = [
        { header: 'Billing Number', key: 'number', width: 22 },
        { header: 'Period Start', key: 'start', width: 15 },
        { header: 'Period End', key: 'end', width: 15 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Total Amount (INR)', key: 'total', width: 20 },
        { header: 'Received (INR)', key: 'received', width: 18 },
        { header: 'Outstanding (INR)', key: 'outstanding', width: 20 },
      ];
      const billings = await BillingPeriod.find().sort({ periodStart: -1 });
      for (const b of billings) {
        billSheet.addRow({
          number: b.billingNumber,
          start: b.periodStart,
          end: b.periodEnd,
          status: b.status,
          total: (b.totalAmountPaise / 100).toFixed(2),
          received: (b.totalReceivedPaise / 100).toFixed(2),
          outstanding: (b.outstandingPaise / 100).toFixed(2),
        });
      }

      // 8. Company Receipts Sheet
      const rcptSheet = workbook.addWorksheet('Company Receipts');
      rcptSheet.columns = [
        { header: 'Payment Date', key: 'date', width: 15 },
        { header: 'Gross Amount (INR)', key: 'grossAmount', width: 20 },
        { header: 'Commission (%)', key: 'commissionPct', width: 16 },
        { header: 'Commission Amount (INR)', key: 'commissionAmt', width: 22 },
        { header: 'Amount (INR)', key: 'amount', width: 18 },
        { header: 'Method', key: 'method', width: 15 },
        { header: 'Reference', key: 'reference', width: 25 },
        { header: 'Notes', key: 'notes', width: 25 },
      ];
      const payments = await CompanyPayment.find().sort({ paymentDate: -1 });
      for (const p of payments) {
        rcptSheet.addRow({
          date: p.paymentDate ? p.paymentDate.toISOString().split('T')[0] : '',
          grossAmount: ((p.grossAmountPaise ?? p.amountPaise) / 100).toFixed(2),
          commissionPct: (p.commissionPercent ?? 0).toString(),
          commissionAmt: ((p.commissionAmountPaise ?? 0) / 100).toFixed(2),
          amount: (p.amountPaise / 100).toFixed(2),
          method: p.paymentMethod,
          reference: p.transactionReference || '',
          notes: p.notes || '',
        });
      }

      // 9. Expenses Sheet
      const expSheet = workbook.addWorksheet('Expenses');
      expSheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Title', key: 'title', width: 25 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Amount (INR)', key: 'amount', width: 18 },
        { header: 'Method', key: 'method', width: 15 },
        { header: 'Paid Status', key: 'status', width: 15 },
        { header: 'Description', key: 'desc', width: 30 },
      ];
      const expenses = await Expense.find().populate('categoryId', 'name').sort({ expenseDate: -1 });
      for (const e of expenses) {
        expSheet.addRow({
          date: e.expenseDate ? e.expenseDate.toISOString().split('T')[0] : '',
          title: e.title,
          category: (e.categoryId as any)?.name || 'N/A',
          amount: (e.amountPaise / 100).toFixed(2),
          method: e.paymentMethod,
          status: e.isPaid ? 'Paid' : 'Unpaid',
          desc: e.description || '',
        });
      }

      // 10. Financial Summary Sheet
      const finSheet = workbook.addWorksheet('Financial Summary');
      finSheet.columns = [
        { header: 'Metric', key: 'metric', width: 35 },
        { header: 'Amount (INR)', key: 'amount', width: 25 },
      ];
      const fin = await FinancialEngine.getDashboardFinancialSummary();
      finSheet.addRow({ metric: 'Company Revenue Earned (Accrual)', amount: (fin.revenueEarnedPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Company Receipts (Cash in)', amount: (fin.companyReceiptsPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Company Receivables Outstanding', amount: (fin.companyReceivablesPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Worker Wages Accrued', amount: (fin.workerWagesAccruedPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Worker Salary Payments', amount: (fin.workerPaymentsPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Outstanding Worker Wages', amount: (fin.outstandingWorkerWagesPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Worker Advances Disbursed', amount: (fin.advancesPaidPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Worker Advance Balance', amount: (fin.advanceBalancePaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Business Expenses', amount: (fin.businessExpensesPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Gross Margin (Revenue - Wages)', amount: (fin.grossMarginPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Net Operating Profit (Margin - Expenses)', amount: (fin.netOperatingProfitPaise / 100).toFixed(2) });
      finSheet.addRow({ metric: 'Cash Position (Receipts - Disbursements)', amount: (fin.cashPositionPaise / 100).toFixed(2) });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=Niyojan_Export_${new Date().toISOString().split('T')[0]}.xlsx`);

      await workbook.xlsx.write(res);
      res.end();
    } catch (err) {
      console.error('[Export Excel Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'EXPORT_ERROR', message: 'Failed to generate Excel export' },
      });
    }
  }

  static async exportPdf(req: Request, res: Response): Promise<void> {
    try {
      const { type, id } = req.query as { type: string; id?: string };
      // Return structured JSON / HTML template for mobile Expo Print to render cleanly
      const fin = await FinancialEngine.getDashboardFinancialSummary();

      res.status(200).json({
        success: true,
        data: {
          type: type || 'financial_summary',
          generatedAt: new Date().toISOString(),
          financials: fin,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'PDF_EXPORT_ERROR', message: 'Failed to export PDF' },
      });
    }
  }
}
