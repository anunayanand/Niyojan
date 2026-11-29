import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface CompleteFinancialSummaryData {
  periodStart?: string;
  periodEnd?: string;
  adminName?: string;
  companyName?: string;
  financials: {
    revenueEarnedPaise: number;
    companyReceiptsPaise: number;
    companyReceivablesPaise: number;
    workerWagesAccruedPaise: number;
    workerPaymentsPaise: number;
    advancesPaidPaise: number;
    outstandingWorkerWagesPaise: number;
    businessExpensesPaise: number;
    grossMarginPaise: number;
    netOperatingProfitPaise: number;
    cashPositionPaise: number;
  };
  workforce: {
    totalEnrolled: number;
    activeCount: number;
    designationCount?: number;
  };
  attendance: {
    totalWorkingDays: number;
    presentUnits: number;
    halfDays: number;
    absentDays: number;
    attendanceRate: number;
  };
  billingPeriods?: Array<{
    billingNumber: string;
    periodText: string;
    status: string;
    totalAmountPaise: number;
    receivedPaise: number;
    outstandingPaise: number;
  }>;
  expensesByCategory?: Array<{
    categoryName: string;
    totalPaise: number;
    count: number;
  }>;
}

export function generateCompleteFinancialSummaryHtml(data: CompleteFinancialSummaryData): string {
  const {
    periodStart,
    periodEnd,
    adminName = 'Administrator',
    companyName = 'Client Company / Project',
    financials,
    workforce,
    attendance,
  } = data;

  const periodText =
    periodStart && periodEnd
      ? `${formatDateIndian(periodStart)} to ${formatDateIndian(periodEnd)}`
      : 'Complete Financial History';

  const isProfitable = financials.netOperatingProfitPaise >= 0;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Complete Financial Summary</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
        .executive-summary-card {
          background: #F8FAFD;
          border: 1px solid #E2E8F0;
          border-left: 4px solid #173B70;
          border-radius: 6px;
          padding: 12px 14px;
          margin-bottom: 14px;
        }
        .profit-table {
          width: 100%;
          border-collapse: collapse;
          margin: 6px 0 14px 0;
          font-size: 9pt;
        }
        .profit-table td {
          padding: 7px 10px;
          border-bottom: 1px solid #E8EDF5;
        }
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Executive Business Summary',
        docNumber: `SUMMARY-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
        periodStr: periodText,
      })}

      <!-- 1. Executive Overview Card -->
      <div class="executive-summary-card">
        <div style="font-size: 10.5pt; font-weight: 800; color: #173B70; margin-bottom: 3px;">
          Business Performance & Profit Snapshot
        </div>
        <div style="font-size: 8pt; color: #7B8496; margin-bottom: 10px;">
          Primary Administrator: <strong>${adminName}</strong> • Client Project: <strong>${companyName}</strong>
        </div>
        
        <div class="info-grid" style="grid-template-columns: repeat(4, 1fr);">
          <div class="info-item">
            <span class="info-label">Net Profit</span>
            <span class="info-value" style="color: ${isProfitable ? '#16A36A' : '#DC5252'}; font-size: 11pt; font-weight: 800;">
              ${formatRupees(financials.netOperatingProfitPaise)}
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">Cash in Hand</span>
            <span class="info-value" style="color: #173B70; font-size: 11pt; font-weight: 800;">
              ${formatRupees(financials.cashPositionPaise)}
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">Pending from Company</span>
            <span class="info-value" style="color: #2563EB; font-size: 11pt; font-weight: 800;">
              ${formatRupees(financials.companyReceivablesPaise)}
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">Wages to Pay</span>
            <span class="info-value" style="color: #D97706; font-size: 11pt; font-weight: 800;">
              ${formatRupees(financials.outstandingWorkerWagesPaise)}
            </span>
          </div>
        </div>
      </div>

      <!-- 2. Workforce & Attendance Summary -->
      <div class="section-title">2. Workforce Attendance Overview</div>
      <div class="kpi-row">
        <div class="kpi-box navy">
          <div class="kpi-label">Active Workers</div>
          <div class="kpi-value">${workforce.activeCount} Workers</div>
        </div>
        <div class="kpi-box success">
          <div class="kpi-label">Present Days</div>
          <div class="kpi-value">${attendance.presentUnits} Units</div>
        </div>
        <div class="kpi-box warning">
          <div class="kpi-label">Half-Day Records</div>
          <div class="kpi-value">${attendance.halfDays} Units</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Attendance Rate</div>
          <div class="kpi-value">${attendance.attendanceRate.toFixed(1)}%</div>
        </div>
      </div>

      <!-- 3. Company Billing & Inflow Records -->
      <div class="section-title">3. Company Billing & Money Collected</div>
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 30%;">Item Description</th>
            <th class="text-right" style="width: 25%;">Amount (INR)</th>
            <th style="width: 45%;">Plain English Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Total Amount Billed to Company</strong></td>
            <td class="text-right" style="font-weight: 700;">${formatRupees(financials.revenueEarnedPaise)}</td>
            <td>Total money invoiced to client for workforce supplied</td>
          </tr>
          <tr>
            <td><strong>Money Received from Company</strong></td>
            <td class="text-right" style="font-weight: 700; color: #16A36A;">${formatRupees(financials.companyReceiptsPaise)}</td>
            <td>Actual payments deposited by company via bank or cash</td>
          </tr>
          <tr style="background: #F8FAFD; font-weight: 700;">
            <td style="color: #173B70;"><strong>Pending Balance to Collect</strong></td>
            <td class="text-right" style="color: #2563EB; font-weight: 800;">${formatRupees(financials.companyReceivablesPaise)}</td>
            <td>Remaining money company still owes and has to pay</td>
          </tr>
        </tbody>
      </table>

      <!-- 4. Labor Cost & Worker Disbursements -->
      <div class="section-title">4. Worker Wages, Payouts & Advances</div>
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 30%;">Worker Payment Item</th>
            <th class="text-right" style="width: 25%;">Amount (INR)</th>
            <th style="width: 45%;">Plain English Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Total Worker Wages Earned</strong></td>
            <td class="text-right" style="font-weight: 700;">${formatRupees(financials.workerWagesAccruedPaise)}</td>
            <td>Total wages earned by workers from daily attendance</td>
          </tr>
          <tr>
            <td>Salary Paid to Workers</td>
            <td class="text-right" style="color: #16A36A;">${formatRupees(financials.workerPaymentsPaise)}</td>
            <td>Regular salary settlements paid to workers</td>
          </tr>
          <tr>
            <td>Advance Money Given</td>
            <td class="text-right" style="color: #D97706;">${formatRupees(financials.advancesPaidPaise)}</td>
            <td>Advance loans handed out to workers before payday</td>
          </tr>
          <tr style="background: #F8FAFD; font-weight: 700;">
            <td style="color: #173B70;">Pending Wages to Pay</td>
            <td class="text-right" style="color: #D97706; font-weight: 800;">${formatRupees(financials.outstandingWorkerWagesPaise)}</td>
            <td>Remaining unpaid wages you still owe across all workers</td>
          </tr>
        </tbody>
      </table>

      <!-- 5. Business Profit & Cash Summary -->
      <div class="no-break" style="margin-top: 14px;">
        <div class="section-title">5. Final Business Profit Calculation</div>
        <table class="profit-table">
          <tr>
            <td style="font-weight: 600;">Total Money Billed to Company (Revenue):</td>
            <td class="text-right" style="font-weight: 700;">${formatRupees(financials.revenueEarnedPaise)}</td>
          </tr>
          <tr>
            <td style="color: #DC5252;">Less: Worker Wages to Pay:</td>
            <td class="text-right" style="color: #DC5252; font-weight: 600;">- ${formatRupees(financials.workerWagesAccruedPaise)}</td>
          </tr>
          <tr style="background: #F8FAFD; border-top: 1px solid #E8EDF5; border-bottom: 1px solid #E8EDF5;">
            <td style="font-weight: 700; color: #173B70;">Gross Margin (Profit Before Expenses):</td>
            <td class="text-right" style="font-weight: 800; color: #173B70;">${formatRupees(financials.grossMarginPaise)}</td>
          </tr>
          <tr>
            <td style="color: #DC5252;">Less: Site & Travel Expenses:</td>
            <td class="text-right" style="color: #DC5252; font-weight: 600;">- ${formatRupees(financials.businessExpensesPaise)}</td>
          </tr>
          <tr style="border-top: 2px solid #173B70; border-bottom: 2px solid #173B70; background: ${
            isProfitable ? '#EDF9F3' : '#FDF2F2'
          };">
            <td style="padding: 10px 10px; font-weight: 800; font-size: 10.5pt; color: #173B70;">
              Final Net Profit (Take-Home Earnings):
            </td>
            <td class="text-right" style="padding: 10px 10px; font-weight: 800; font-size: 13pt; color: ${
              isProfitable ? '#16A36A' : '#DC5252'
            };">
              ${formatRupees(financials.netOperatingProfitPaise)}
            </td>
          </tr>
        </table>
      </div>

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
