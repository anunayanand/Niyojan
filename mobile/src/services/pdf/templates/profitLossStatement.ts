import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface ProfitLossStatementData {
  periodStart?: string;
  periodEnd?: string;
  financials: {
    revenueEarnedPaise: number;
    workerWagesAccruedPaise: number;
    grossMarginPaise: number;
    businessExpensesPaise: number;
    netOperatingProfitPaise: number;
    // Cash flow metrics
    companyReceiptsPaise: number;
    workerPaymentsPaise: number;
    advancesPaidPaise: number;
    cashPositionPaise: number;
  };
  supportingData?: {
    wagesByDesignation?: Array<{ designation: string; amountPaise: number; workerCount: number }>;
    expensesByCategory?: Array<{ category: string; amountPaise: number }>;
    billingPeriods?: Array<{ billingNumber: string; periodText: string; amountPaise: number; status: string }>;
  };
}

export function generateProfitLossStatementHtml(data: ProfitLossStatementData): string {
  const { periodStart, periodEnd, financials, supportingData } = data;

  const periodText =
    periodStart && periodEnd
      ? `${formatDateIndian(periodStart)} to ${formatDateIndian(periodEnd)}`
      : 'Complete Financial History';

  const isProfitable = financials.netOperatingProfitPaise >= 0;
  const isCashPositive = financials.cashPositionPaise >= 0;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Profit & Loss Statement</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
        .statement-table {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0 16px 0;
        }
        .statement-table td {
          padding: 8px 12px;
          border-bottom: 1px solid #E8EDF5;
          font-size: 9pt;
        }
        .statement-table tr.header-row td {
          background: #173B70;
          color: #FFFFFF;
          font-weight: 700;
          text-transform: uppercase;
          font-size: 8pt;
          letter-spacing: 0.5px;
        }
        .statement-table tr.total-row td {
          background: #F2F7FF;
          font-weight: 700;
          color: #173B70;
          font-size: 9.5pt;
          border-top: 1px solid #173B70;
          border-bottom: 1px solid #173B70;
        }
        .statement-table tr.highlight-profit td {
          background: ${isProfitable ? '#EDF9F3' : '#FDF2F2'};
          font-weight: 800;
          color: ${isProfitable ? '#16A36A' : '#DC5252'};
          font-size: 11pt;
          border-top: 2px solid ${isProfitable ? '#16A36A' : '#DC5252'};
          border-bottom: 2px solid ${isProfitable ? '#16A36A' : '#DC5252'};
        }
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Profit & Loss Statement',
        docNumber: `P&L-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
        periodStr: periodText,
      })}

      <!-- 4 Summary KPI Cards -->
      <div class="kpi-row">
        <div class="kpi-box navy">
          <div class="kpi-label">Money Billed</div>
          <div class="kpi-value">${formatRupees(financials.revenueEarnedPaise)}</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Gross Margin</div>
          <div class="kpi-value">${formatRupees(financials.grossMarginPaise)}</div>
        </div>
        <div class="kpi-box ${isProfitable ? 'success' : 'warning'}">
          <div class="kpi-label">Net Profit</div>
          <div class="kpi-value" style="color: ${isProfitable ? '#16A36A' : '#DC5252'};">
            ${formatRupees(financials.netOperatingProfitPaise)}
          </div>
        </div>
        <div class="kpi-box ${isCashPositive ? 'navy' : 'warning'}">
          <div class="kpi-label">Cash in Hand</div>
          <div class="kpi-value">${formatRupees(financials.cashPositionPaise)}</div>
        </div>
      </div>

      <!-- Section 1: Business Profit Calculation -->
      <div class="section-title">Part 1: Business Profit & Loss Overview</div>
      <div class="section-subtitle">Total money billed to client company minus worker wages and site expenses.</div>
      
      <table class="statement-table">
        <tr class="header-row">
          <td style="width: 70%;">Business Account Item</td>
          <td class="text-right" style="width: 30%;">Amount (INR)</td>
        </tr>
        <tr>
          <td><strong>Total Money Billed to Company (Revenue)</strong></td>
          <td class="text-right" style="font-weight: 700;">${formatRupees(financials.revenueEarnedPaise)}</td>
        </tr>
        <tr>
          <td style="padding-left: 24px; color: #DC5252;">Less: Worker Wages to Pay</td>
          <td class="text-right" style="color: #DC5252;">- ${formatRupees(financials.workerWagesAccruedPaise)}</td>
        </tr>
        <tr class="total-row">
          <td><strong>Gross Margin (Profit Before Site Expenses)</strong></td>
          <td class="text-right" style="font-weight: 800;">${formatRupees(financials.grossMarginPaise)}</td>
        </tr>
        <tr>
          <td style="padding-left: 24px; color: #DC5252;">Less: Site & Travel Expenses</td>
          <td class="text-right" style="color: #DC5252;">- ${formatRupees(financials.businessExpensesPaise)}</td>
        </tr>
        <tr class="highlight-profit">
          <td>FINAL NET BUSINESS PROFIT</td>
          <td class="text-right">${formatRupees(financials.netOperatingProfitPaise)}</td>
        </tr>
      </table>

      <!-- Section 2: Actual Cash In & Out Movement -->
      <div class="section-title" style="margin-top: 18px;">Part 2: Actual Cash In & Out (Cash Flow)</div>
      <div class="section-subtitle">Real money deposited into your bank account versus payments paid out to workers and suppliers.</div>

      <table class="statement-table">
        <tr class="header-row">
          <td style="width: 70%;">Cash Movement Item</td>
          <td class="text-right" style="width: 30%;">Amount (INR)</td>
        </tr>
        <tr>
          <td><strong>Money Received from Client (Cash In)</strong></td>
          <td class="text-right" style="font-weight: 700; color: #16A36A;">+ ${formatRupees(financials.companyReceiptsPaise)}</td>
        </tr>
        <tr>
          <td style="padding-left: 24px;">Less: Salary Paid to Workers (Cash Out)</td>
          <td class="text-right" style="color: #DC5252;">- ${formatRupees(financials.workerPaymentsPaise)}</td>
        </tr>
        <tr>
          <td style="padding-left: 24px;">Less: Advance Given to Workers (Cash Out)</td>
          <td class="text-right" style="color: #D97706;">- ${formatRupees(financials.advancesPaidPaise || 0)}</td>
        </tr>
        <tr>
          <td style="padding-left: 24px;">Less: Site Expenses Paid (Cash Out)</td>
          <td class="text-right" style="color: #DC5252;">- ${formatRupees(financials.businessExpensesPaise)}</td>
        </tr>
        <tr class="total-row">
          <td><strong>NET CASH POSITION (Actual Cash In Hand)</strong></td>
          <td class="text-right" style="font-size: 10.5pt; color: ${isCashPositive ? '#173B70' : '#DC5252'};">
            ${formatRupees(financials.cashPositionPaise)}
          </td>
        </tr>
      </table>

      <!-- Supporting Tables (If provided) -->
      ${
        supportingData?.wagesByDesignation && supportingData.wagesByDesignation.length > 0
          ? `
        <div class="no-break" style="margin-top: 14px;">
          <div class="section-title">Worker Wages by Job Role</div>
          <table class="pdf-table">
            <thead>
              <tr>
                <th style="width: 50%;">Job Role / Trade</th>
                <th class="text-center" style="width: 20%;">Workers</th>
                <th class="text-right" style="width: 30%;">Total Wages</th>
              </tr>
            </thead>
            <tbody>
              ${supportingData.wagesByDesignation
                .map(
                  (d) => `
                <tr>
                  <td><strong>${d.designation}</strong></td>
                  <td class="text-center">${d.workerCount}</td>
                  <td class="text-right">${formatRupees(d.amountPaise)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
          : ''
      }

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
