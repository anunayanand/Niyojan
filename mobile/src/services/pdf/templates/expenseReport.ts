import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface ExpenseReportData {
  periodStart?: string;
  periodEnd?: string;
  totalExpensesPaise: number;
  totalPaidPaise: number;
  expenseCount: number;
  categoryBreakdown: Array<{
    categoryName: string;
    totalAmountPaise: number;
    count: number;
  }>;
  expenses: Array<{
    expenseDate: string | Date;
    title: string;
    categoryName: string;
    paymentMethod: string;
    amountPaise: number;
    description?: string;
    isPaid?: boolean;
  }>;
}

export function generateExpenseReportHtml(data: ExpenseReportData): string {
  const {
    periodStart,
    periodEnd,
    totalExpensesPaise,
    totalPaidPaise,
    expenseCount,
    categoryBreakdown = [],
    expenses = [],
  } = data;

  const periodText =
    periodStart && periodEnd
      ? `${formatDateIndian(periodStart)} to ${formatDateIndian(periodEnd)}`
      : 'All Recorded Expenses';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Business Expense Report</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Business Expense Report',
        docNumber: `EXP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
        periodStr: periodText,
      })}

      <!-- Summary KPI Cards -->
      <div class="kpi-row">
        <div class="kpi-box navy">
          <div class="kpi-label">Total Expenses</div>
          <div class="kpi-value">${formatRupees(totalExpensesPaise)}</div>
        </div>
        <div class="kpi-box success">
          <div class="kpi-label">Total Paid</div>
          <div class="kpi-value">${formatRupees(totalPaidPaise)}</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Expense Items</div>
          <div class="kpi-value">${expenseCount} Records</div>
        </div>
      </div>

      <!-- Category Breakdown -->
      ${
        categoryBreakdown.length > 0
          ? `
        <div class="section-title">Expense Breakdown by Category</div>
        <table class="pdf-table" style="margin-bottom: 16px;">
          <thead>
            <tr>
              <th style="width: 50%;">Expense Category</th>
              <th class="text-center" style="width: 20%;">Items</th>
              <th class="text-right" style="width: 30%;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${categoryBreakdown
              .map(
                (cat) => `
              <tr>
                <td><strong>${cat.categoryName}</strong></td>
                <td class="text-center">${cat.count}</td>
                <td class="text-right" style="font-weight: 600;">${formatRupees(cat.totalAmountPaise)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td class="text-center">${expenseCount}</td>
              <td class="text-right">${formatRupees(totalExpensesPaise)}</td>
            </tr>
          </tfoot>
        </table>
      `
          : ''
      }

      <!-- Detailed Expenses Table -->
      <div class="section-title">Detailed Expense Transactions</div>
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 15%;">Date</th>
            <th style="width: 30%;">Expense Title</th>
            <th style="width: 20%;">Category</th>
            <th style="width: 15%;">Method</th>
            <th class="text-right" style="width: 20%;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${
            expenses.length > 0
              ? expenses
                  .map(
                    (e) => `
                <tr>
                  <td>${formatDateIndian(e.expenseDate)}</td>
                  <td>
                    <strong>${e.title}</strong>
                    ${e.description ? `<br/><span style="font-size: 7.5pt; color: #7B8496;">${e.description}</span>` : ''}
                  </td>
                  <td>${e.categoryName}</td>
                  <td style="text-transform: uppercase;">${e.paymentMethod.replace('_', ' ')}</td>
                  <td class="text-right" style="font-weight: 600;">${formatRupees(e.amountPaise)}</td>
                </tr>
              `
                  )
                  .join('')
              : `
              <tr>
                <td colspan="5" class="text-center" style="color: #7B8496; padding: 14px;">
                  No business expenses recorded for this period.
                </td>
              </tr>
            `
          }
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4">Total Expenses</td>
            <td class="text-right">${formatRupees(totalExpensesPaise)}</td>
          </tr>
        </tfoot>
      </table>

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
