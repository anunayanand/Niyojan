import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

// Import the 8 template generators from mobile/src/services/pdf/
import { generateWorkerSalaryStatementHtml } from '../../../mobile/src/services/pdf/templates/workerSalaryStatement';
import { generateWorkerPaymentReceiptHtml } from '../../../mobile/src/services/pdf/templates/workerPaymentReceipt';
import { generateCompanyBillingStatementHtml } from '../../../mobile/src/services/pdf/templates/companyBillingStatement';
import { generateCompanyPaymentReceiptHtml } from '../../../mobile/src/services/pdf/templates/companyPaymentReceipt';
import { generateAttendanceReportHtml } from '../../../mobile/src/services/pdf/templates/attendanceReport';
import { generateExpenseReportHtml } from '../../../mobile/src/services/pdf/templates/expenseReport';
import { generateProfitLossStatementHtml } from '../../../mobile/src/services/pdf/templates/profitLossStatement';
import { generateCompleteFinancialSummaryHtml } from '../../../mobile/src/services/pdf/templates/completeFinancialSummary';

const OUTPUT_DIR = path.resolve(__dirname, '../../../generated_pdfs');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const ARTIFACT_DIR = 'C:\\Users\\anuna\\.gemini\\antigravity\\brain\\c9d944fa-6977-43f0-8049-c4d538b83222';

// Locate Chrome or Edge
const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browserExe = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!browserExe) {
  console.error('Neither Google Chrome nor Microsoft Edge was found on the system.');
}

console.log(`Using browser for PDF generation: ${browserExe}`);

// -------------------------------------------------------------
// Sample 1: Worker Salary Statement
// -------------------------------------------------------------
const workerSalaryStatementHtml = generateWorkerSalaryStatementHtml({
  worker: {
    workerCode: 'WKR-001',
    name: 'Ramesh Kumar',
    designationName: 'Senior Mason / Mistri',
    phone: '+91 98765 43210',
    joiningDate: '2026-01-15',
  },
  statementPeriod: {
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  },
  financials: {
    totalEarnedWagesPaise: 2475000, // ₹24,750.00
    totalSalaryPaidPaise: 1800000,  // ₹18,000.00
    totalAdvancesPaise: 400000,     // ₹4,000.00
    totalAdjustmentsPaise: 0,
    totalReceivedPaise: 2200000,    // ₹22,000.00
    remainingWagesPaise: 275000,    // ₹2,750.00
    advanceBalancePaise: 100000,    // ₹1,000.00 remaining advance
  },
  attendanceSummary: {
    totalWorkingDays: 26,
    presentDays: 22,
    halfDays: 3,
    absentDays: 1,
    effectiveDays: 23.5,
  },
  attendanceRecords: [
    { date: '2026-11-01', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-02', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-03', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-04', status: 'half_day', attendanceFraction: 0.5, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 47500 },
    { date: '2026-11-05', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-06', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-07', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-09', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
    { date: '2026-11-10', status: 'absent', attendanceFraction: 0.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 0 },
    { date: '2026-11-11', status: 'present', attendanceFraction: 1.0, companyRateSnapshotPaise: 120000, workerWageSnapshotPaise: 95000, workerWagePaise: 95000 },
  ],
  transactions: [
    { paymentDate: '2026-11-05', type: 'advance', paymentMethod: 'Cash', amountPaise: 400000, notes: 'Festival advance for Deepawali' },
    { paymentDate: '2026-11-20', type: 'salary_payment', paymentMethod: 'UPI', transactionReference: 'UPI-98327461829', amountPaise: 1800000, notes: 'Mid-month settlement payment' },
  ],
});

// -------------------------------------------------------------
// Sample 2: Worker Payment Receipt
// -------------------------------------------------------------
const workerPaymentReceiptHtml = generateWorkerPaymentReceiptHtml({
  receiptNumber: 'RCP-WKR-20261129-0042',
  paymentDate: '2026-11-29T14:30:00.000Z',
  worker: {
    workerCode: 'WKR-001',
    name: 'Ramesh Kumar',
    designationName: 'Senior Mason',
    phone: '+91 98765 43210',
  },
  transaction: {
    amountPaise: 1500000, // ₹15,000.00
    type: 'salary_payment',
    paymentMethod: 'UPI / Bank Transfer',
    transactionReference: 'UPI/AXIS/632194829104',
    notes: 'Wages settlement for November 1-20 work period',
  },
  balanceContext: {
    outstandingBeforePaise: 1775000, // ₹17,750.00
    outstandingAfterPaise: 275000,    // ₹2,750.00
    advanceBalanceAfterPaise: 0,
  },
  authorizedByName: 'Anunay Anand (Managing Director)',
});

// -------------------------------------------------------------
// Sample 3: Company Billing Statement
// -------------------------------------------------------------
const companyBillingStatementHtml = generateCompanyBillingStatementHtml({
  billingNumber: 'INV-LT-2026-11',
  companyName: 'Larsen & Toubro Construction Ltd (Metro Line 3)',
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  issueDate: '2026-11-30',
  dueDate: '2026-12-15',
  status: 'partially_paid',
  totalAmountPaise: 38500000, // ₹3,85,000.00
  totalReceivedPaise: 25000000, // ₹2,50,000.00
  outstandingPaise: 13500000,  // ₹1,35,000.00
  items: [
    { workerCode: 'WKR-001', workerName: 'Ramesh Kumar', designationName: 'Senior Mason', presentDays: 22, halfDays: 3, absentDays: 1, effectiveDays: 23.5, companyDailyRatePaise: 120000, totalAmountPaise: 2820000 },
    { workerCode: 'WKR-002', workerName: 'Suresh Yadav', designationName: 'Master Carpenter', presentDays: 24, halfDays: 1, absentDays: 1, effectiveDays: 24.5, companyDailyRatePaise: 130000, totalAmountPaise: 3185000 },
    { workerCode: 'WKR-003', workerName: 'Sunita Devi', designationName: 'Safety Supervisor', presentDays: 25, halfDays: 0, absentDays: 1, effectiveDays: 25.0, companyDailyRatePaise: 140000, totalAmountPaise: 3500000 },
    { workerCode: 'WKR-004', workerName: 'Rajesh Verma', designationName: 'Certified Electrician', presentDays: 23, halfDays: 2, absentDays: 1, effectiveDays: 24.0, companyDailyRatePaise: 125000, totalAmountPaise: 3000000 },
    { workerCode: 'WKR-005', workerName: 'Amit Paswan', designationName: 'Bar Bender & Steel Fixer', presentDays: 22, halfDays: 2, absentDays: 2, effectiveDays: 23.0, companyDailyRatePaise: 110000, totalAmountPaise: 2530000 },
  ],
  notes: 'Invoice for supplied skilled workforce under Master Service Agreement #MSA-2026-09. Please remit via RTGS.',
});

// -------------------------------------------------------------
// Sample 4: Company Payment Receipt
// -------------------------------------------------------------
const companyPaymentReceiptHtml = generateCompanyPaymentReceiptHtml({
  receiptNumber: 'RCP-CMP-20261129-0018',
  paymentDate: '2026-11-29T11:15:00.000Z',
  companyName: 'Larsen & Toubro Construction Ltd (Metro Line 3)',
  amountPaise: 25000000, // ₹2,50,000.00
  paymentMethod: 'RTGS / NEFT',
  transactionReference: 'HDFCR2026112900984712',
  notes: 'First milestone payment against November billing INV-LT-2026-11',
  allocations: [
    {
      billingNumber: 'INV-LT-2026-11',
      periodText: '01 Nov 2026 to 30 Nov 2026',
      allocatedAmountPaise: 25000000,
      billingTotalPaise: 38500000,
      remainingBillOutstandingPaise: 13500000,
    },
  ],
  totalCompanyReceivablesAfterPaise: 13500000,
  authorizedByName: 'Anunay Anand (Managing Director)',
});

// -------------------------------------------------------------
// Sample 5: Attendance Report
// -------------------------------------------------------------
const attendanceReportHtml = generateAttendanceReportHtml({
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  totalWorkers: 12,
  totalPresentUnits: 284,
  totalHalfDays: 16,
  totalAbsentDays: 12,
  totalEffectiveDays: 292,
  attendancePercentage: 93.6,
  workerSummary: [
    { workerCode: 'WKR-001', name: 'Ramesh Kumar', designation: 'Senior Mason', presentDays: 22, halfDays: 3, absentDays: 1, effectiveDays: 23.5, totalWorkerWagesPaise: 2232500, totalCompanyAmountPaise: 2820000 },
    { workerCode: 'WKR-002', name: 'Suresh Yadav', designation: 'Master Carpenter', presentDays: 24, halfDays: 1, absentDays: 1, effectiveDays: 24.5, totalWorkerWagesPaise: 2450000, totalCompanyAmountPaise: 3185000 },
    { workerCode: 'WKR-003', name: 'Sunita Devi', designation: 'Safety Supervisor', presentDays: 25, halfDays: 0, absentDays: 1, effectiveDays: 25.0, totalWorkerWagesPaise: 2625000, totalCompanyAmountPaise: 3500000 },
    { workerCode: 'WKR-004', name: 'Rajesh Verma', designation: 'Certified Electrician', presentDays: 23, halfDays: 2, absentDays: 1, effectiveDays: 24.0, totalWorkerWagesPaise: 2280000, totalCompanyAmountPaise: 3000000 },
    { workerCode: 'WKR-005', name: 'Amit Paswan', designation: 'Bar Bender & Steel Fixer', presentDays: 22, halfDays: 2, absentDays: 2, effectiveDays: 23.0, totalWorkerWagesPaise: 1955000, totalCompanyAmountPaise: 2530000 },
  ],
});

// -------------------------------------------------------------
// Sample 6: Expense Report
// -------------------------------------------------------------
const expenseReportHtml = generateExpenseReportHtml({
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  totalExpensesPaise: 4250000, // ₹42,500.00
  totalPaidPaise: 4250000,
  expenseCount: 5,
  categoryBreakdown: [
    { categoryName: 'Tools & Safety Equipment', totalAmountPaise: 1850000, count: 2 },
    { categoryName: 'Worker Transportation & Fuel', totalAmountPaise: 1400000, count: 1 },
    { categoryName: 'Site Refreshments & Water', totalAmountPaise: 650000, count: 1 },
    { categoryName: 'Printing, Stationery & Passes', totalAmountPaise: 350000, count: 1 },
  ],
  expenses: [
    { expenseDate: '2026-11-05', title: 'Safety Helmets & High-Vis Jackets', categoryName: 'Tools & Safety Equipment', paymentMethod: 'UPI', amountPaise: 1250000, isPaid: true, description: '15 sets for new site deputation' },
    { expenseDate: '2026-11-12', title: 'Monthly Worker Mini-Bus Fuel', categoryName: 'Worker Transportation & Fuel', paymentMethod: 'Card', amountPaise: 1400000, isPaid: true, description: 'Pick and drop shuttle fuel' },
    { expenseDate: '2026-11-18', title: 'Industrial Safety Gloves & Goggles', categoryName: 'Tools & Safety Equipment', paymentMethod: 'Cash', amountPaise: 600000, isPaid: true, description: 'Replacement protective gear' },
    { expenseDate: '2026-11-22', title: 'Filtered Water Cans for Site', categoryName: 'Site Refreshments & Water', paymentMethod: 'Cash', amountPaise: 650000, isPaid: true, description: '20-liter jars for crew' },
    { expenseDate: '2026-11-28', title: 'Gate Passes & Biometric Cards', categoryName: 'Printing, Stationery & Passes', paymentMethod: 'UPI', amountPaise: 350000, isPaid: true, description: 'L&T Site ID badges' },
  ],
});

// -------------------------------------------------------------
// Sample 7: Profit & Loss Statement
// -------------------------------------------------------------
const profitLossStatementHtml = generateProfitLossStatementHtml({
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  financials: {
    revenueEarnedPaise: 38500000,          // ₹3,85,000.00
    workerWagesAccruedPaise: 26800000,     // ₹2,68,000.00
    grossMarginPaise: 11700000,            // ₹1,17,000.00
    businessExpensesPaise: 4250000,        // ₹42,500.00
    netOperatingProfitPaise: 7450000,      // ₹74,500.00
    companyReceiptsPaise: 25000000,        // ₹2,50,000.00
    workerPaymentsPaise: 18500000,         // ₹1,85,000.00
    advancesPaidPaise: 2500000,            // ₹25,000.00
    cashPositionPaise: -250000,            // -₹2,500.00
  },
  supportingData: {
    wagesByDesignation: [
      { designation: 'Senior Mason / Mistri', amountPaise: 8900000, workerCount: 4 },
      { designation: 'Master Carpenter', amountPaise: 6370000, workerCount: 3 },
      { designation: 'Certified Electrician', amountPaise: 4560000, workerCount: 2 },
      { designation: 'Safety Supervisor', amountPaise: 3500000, workerCount: 1 },
      { designation: 'Bar Bender & Steel Fixer', amountPaise: 3470000, workerCount: 2 },
    ],
    expensesByCategory: [
      { category: 'Tools & Safety Equipment', amountPaise: 1850000 },
      { category: 'Worker Transportation & Fuel', amountPaise: 1400000 },
      { category: 'Site Refreshments & Water', amountPaise: 650000 },
      { category: 'Printing, Stationery & Passes', amountPaise: 350000 },
    ],
    billingPeriods: [
      { billingNumber: 'INV-LT-2026-11', periodText: '01 Nov to 30 Nov 2026', amountPaise: 38500000, status: 'partially_paid' },
    ],
  },
});

// -------------------------------------------------------------
// Sample 8: Complete Financial Summary
// -------------------------------------------------------------
const completeFinancialSummaryHtml = generateCompleteFinancialSummaryHtml({
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  adminName: 'Anunay Anand',
  companyName: 'Niyojan Workforce & Project Services',
  financials: {
    revenueEarnedPaise: 38500000,          // ₹3,85,000.00
    companyReceiptsPaise: 25000000,        // ₹2,50,000.00
    companyReceivablesPaise: 13500000,     // ₹1,35,000.00
    workerWagesAccruedPaise: 26800000,     // ₹2,68,000.00
    workerPaymentsPaise: 18500000,         // ₹1,85,000.00
    advancesPaidPaise: 2500000,            // ₹25,000.00
    outstandingWorkerWagesPaise: 5800000,  // ₹58,000.00
    businessExpensesPaise: 4250000,        // ₹42,500.00
    grossMarginPaise: 11700000,            // ₹1,17,000.00
    netOperatingProfitPaise: 7450000,      // ₹74,500.00
    cashPositionPaise: -250000,            // -₹2,500.00
  },
  workforce: {
    totalEnrolled: 12,
    activeCount: 12,
    designationCount: 5,
  },
  attendance: {
    totalWorkingDays: 26,
    presentUnits: 284,
    halfDays: 16,
    absentDays: 12,
    attendanceRate: 93.6,
  },
  billingPeriods: [
    { billingNumber: 'INV-LT-2026-11', periodText: '01 Nov 2026 to 30 Nov 2026', status: 'partially_paid', totalAmountPaise: 38500000, receivedPaise: 25000000, outstandingPaise: 13500000 },
  ],
  expensesByCategory: [
    { categoryName: 'Tools & Safety Equipment', totalPaise: 1850000, count: 2 },
    { categoryName: 'Worker Transportation & Fuel', totalPaise: 1400000, count: 1 },
    { categoryName: 'Site Refreshments & Water', totalPaise: 650000, count: 1 },
    { categoryName: 'Printing, Stationery & Passes', totalPaise: 350000, count: 1 },
  ],
});

// List of all documents to render
const documents = [
  { name: '01_worker_salary_statement', title: 'Worker Salary Statement', html: workerSalaryStatementHtml },
  { name: '02_worker_payment_receipt', title: 'Worker Payment Receipt', html: workerPaymentReceiptHtml },
  { name: '03_company_billing_statement', title: 'Company Billing Statement', html: companyBillingStatementHtml },
  { name: '04_company_payment_receipt', title: 'Company Payment Receipt', html: companyPaymentReceiptHtml },
  { name: '05_attendance_report', title: 'Attendance Report', html: attendanceReportHtml },
  { name: '06_expense_report', title: 'Expense Report', html: expenseReportHtml },
  { name: '07_profit_loss_statement', title: 'Profit & Loss Statement', html: profitLossStatementHtml },
  { name: '08_complete_financial_summary', title: 'Complete Financial Summary', html: completeFinancialSummaryHtml },
];

console.log(`Writing HTML files and generating vector PDFs in: ${OUTPUT_DIR}\n`);

// Create temporary user data directory for headless Chrome
const tempProfileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome_pdf_'));

for (const doc of documents) {
  const htmlPath = path.join(OUTPUT_DIR, `${doc.name}.html`);
  const pdfPath = path.join(OUTPUT_DIR, `${doc.name}.pdf`);
  const pngPath = path.join(OUTPUT_DIR, `${doc.name}.png`);
  const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;

  fs.writeFileSync(htmlPath, doc.html, 'utf-8');
  console.log(`[HTML] Saved: ${htmlPath}`);

  if (browserExe) {
    // 1. Generate crisp vector PDF
    try {
      execFileSync(browserExe, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--no-pdf-header-footer',
        `--user-data-dir=${tempProfileDir}`,
        `--print-to-pdf=${pdfPath}`,
        fileUrl,
      ], { timeout: 20000 });
      const pdfStats = fs.statSync(pdfPath);
      console.log(`[PDF]  Generated: ${pdfPath} (${(pdfStats.size / 1024).toFixed(1)} KB)`);
    } catch (e: any) {
      console.error(`Error generating PDF for ${doc.name}:`, e.message);
    }

    // 2. Generate high-resolution preview screenshot
    try {
      execFileSync(browserExe, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        `--user-data-dir=${tempProfileDir}`,
        '--window-size=1000,1400',
        '--force-device-scale-factor=1.5',
        `--screenshot=${pngPath}`,
        fileUrl,
      ], { timeout: 20000 });
      const pngStats = fs.statSync(pngPath);
      console.log(`[PNG]  Captured: ${pngPath} (${(pngStats.size / 1024).toFixed(1)} KB)`);

      // Copy PNG to artifact directory for presentation if artifact directory exists
      if (fs.existsSync(ARTIFACT_DIR)) {
        const artifactPng = path.join(ARTIFACT_DIR, `${doc.name}.png`);
        fs.copyFileSync(pngPath, artifactPng);
        console.log(`[SYNC] Copied to artifact: ${artifactPng}`);
      }
      console.log('');
    } catch (e: any) {
      console.error(`Error capturing PNG for ${doc.name}:`, e.message);
    }
  }
}

// Clean up temp dir
try {
  fs.rmSync(tempProfileDir, { recursive: true, force: true });
} catch {}

console.log('All 8 PDF and preview files generated successfully!');
