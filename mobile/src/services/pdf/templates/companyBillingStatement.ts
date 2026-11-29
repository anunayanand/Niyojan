import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface CompanyBillingStatementData {
  billingNumber: string;
  companyName?: string;
  periodStart: string;
  periodEnd: string;
  issueDate?: string | Date;
  dueDate?: string | Date;
  status: 'draft' | 'finalized' | 'partially_paid' | 'paid' | string;
  totalAmountPaise: number;
  totalReceivedPaise: number;
  outstandingPaise: number;
  items: Array<{
    workerCode: string;
    workerName: string;
    designationName: string;
    presentDays: number;
    halfDays: number;
    absentDays?: number;
    effectiveDays: number;
    companyDailyRatePaise: number;
    totalAmountPaise: number;
  }>;
  notes?: string;
}

export function generateCompanyBillingStatementHtml(data: CompanyBillingStatementData): string {
  const {
    billingNumber,
    companyName = 'Client Company / Project Principal',
    periodStart,
    periodEnd,
    issueDate = new Date(),
    dueDate,
    status,
    totalAmountPaise,
    totalReceivedPaise,
    outstandingPaise,
    items = [],
    notes,
  } = data;

  const totalWorkersBilled = items.length;
  const totalAttendanceUnits = items.reduce((sum, it) => sum + (it.effectiveDays || 0), 0);

  const statusLabel =
    status === 'paid'
      ? 'PAID'
      : status === 'partially_paid'
      ? 'PARTIALLY PAID'
      : status === 'finalized'
      ? 'FINALIZED'
      : 'DRAFT';

  const statusBadgeClass =
    status === 'paid'
      ? 'badge-paid'
      : status === 'partially_paid'
      ? 'badge-half'
      : status === 'finalized'
      ? 'badge-pending'
      : 'badge-half';

  const periodText = `${formatDateIndian(periodStart)} to ${formatDateIndian(periodEnd)}`;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Company Billing Statement - ${billingNumber}</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Company Billing Statement',
        docNumber: billingNumber,
        periodStr: periodText,
        dateStr: typeof issueDate === 'string' ? issueDate : issueDate.toISOString(),
      })}

      <!-- Client & Bill Overview Card -->
      <div class="info-card">
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Billed To (Company)</span>
            <span class="info-value" style="font-size: 11pt; color: #173B70;">${companyName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Statement Status</span>
            <span class="info-value">
              <span class="badge ${statusBadgeClass}">${statusLabel}</span>
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">Billing Cycle</span>
            <span class="info-value">${periodText}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Statement Date</span>
            <span class="info-value">${formatDateIndian(issueDate)}</span>
          </div>
          ${
            dueDate
              ? `
            <div class="info-item">
              <span class="info-label">Payment Due Date</span>
              <span class="info-value" style="color: #DC5252;">${formatDateIndian(dueDate)}</span>
            </div>
          `
              : ''
          }
        </div>
      </div>

      <!-- 4 KPI Summary Cards -->
      <div class="kpi-row">
        <div class="kpi-box navy">
          <div class="kpi-label">Workers Deployed</div>
          <div class="kpi-value">${totalWorkersBilled} Personnel</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Workforce Units</div>
          <div class="kpi-value">${totalAttendanceUnits.toFixed(1)} Days</div>
        </div>
        <div class="kpi-box ${status === 'paid' ? 'success' : 'warning'}">
          <div class="kpi-label">Payments Received</div>
          <div class="kpi-value">${formatRupees(totalReceivedPaise)}</div>
        </div>
        <div class="kpi-box ${outstandingPaise > 0 ? 'primary' : 'success'}">
          <div class="kpi-label">Outstanding Due</div>
          <div class="kpi-value">${formatRupees(outstandingPaise)}</div>
        </div>
      </div>

      <!-- Detailed Worker Billing Table -->
      <div class="section-title">Workforce Deployment & Rate Details</div>
      <div class="section-subtitle">Based on verified daily biometric/manual site attendance records and agreed company daily rates.</div>
      
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 14%;">Code</th>
            <th style="width: 26%;">Worker Name</th>
            <th style="width: 22%;">Trade Designation</th>
            <th class="text-right" style="width: 12%;">Units</th>
            <th class="text-right" style="width: 13%;">Daily Rate</th>
            <th class="text-right" style="width: 13%;">Total Billed</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (it) => `
            <tr>
              <td><strong>${it.workerCode}</strong></td>
              <td>${it.workerName}</td>
              <td>${it.designationName}</td>
              <td class="text-right">${it.effectiveDays.toFixed(1)}</td>
              <td class="text-right">${formatRupees(it.companyDailyRatePaise)}</td>
              <td class="text-right" style="font-weight: 600;">${formatRupees(it.totalAmountPaise)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">Total (${totalWorkersBilled} Workers)</td>
            <td class="text-right">${totalAttendanceUnits.toFixed(1)}</td>
            <td class="text-right">—</td>
            <td class="text-right">${formatRupees(totalAmountPaise)}</td>
          </tr>
        </tfoot>
      </table>

      <!-- Settlement Summary Panel -->
      <div class="no-break" style="margin-top: 14px;">
        <div class="section-title">Billing Settlement Summary</div>
        <div class="info-card" style="background: #F8FAFD; border: 1.5px solid #2563EB;">
          <table style="width: 100%; font-size: 9.5pt;">
            <tr>
              <td style="padding: 5px 0;">Total Current Statement Amount:</td>
              <td class="text-right" style="font-weight: 600;">${formatRupees(totalAmountPaise)}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0;">Less: Company Receipts Allocated to This Bill:</td>
              <td class="text-right" style="font-weight: 700; color: #16A36A;">- ${formatRupees(totalReceivedPaise)}</td>
            </tr>
            <tr style="border-top: 1.5px solid #E8EDF5; font-size: 11pt;">
              <td style="padding: 9px 0; font-weight: 700; color: #173B70;">Net Remaining Balance Due from Company:</td>
              <td class="text-right" style="padding: 9px 0; font-weight: 800; color: ${
                outstandingPaise > 0 ? '#2563EB' : '#16A36A'
              }; font-size: 13pt;">
                ${formatRupees(outstandingPaise)}
              </td>
            </tr>
          </table>
        </div>
      </div>

      ${
        notes
          ? `
        <div class="info-card" style="margin-top: 10px;">
          <span class="info-label">Notes & Instructions</span>
          <div style="font-size: 8.5pt; color: #172033; margin-top: 4px;">${notes}</div>
        </div>
      `
          : ''
      }

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
