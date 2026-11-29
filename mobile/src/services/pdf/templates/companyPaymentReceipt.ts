import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian, formatDateTimeIndian, numberToIndianWords } from '../pdfFormatters';

export interface CompanyPaymentReceiptData {
  receiptNumber: string;
  paymentDate: string | Date;
  companyName?: string;
  amountPaise: number;
  paymentMethod: string;
  transactionReference?: string;
  notes?: string;
  allocations?: Array<{
    billingNumber: string;
    periodText: string;
    allocatedAmountPaise: number;
    billingTotalPaise?: number;
    remainingBillOutstandingPaise?: number;
  }>;
  totalCompanyReceivablesAfterPaise?: number;
  authorizedByName?: string;
}

export function generateCompanyPaymentReceiptHtml(data: CompanyPaymentReceiptData): string {
  const {
    receiptNumber,
    paymentDate,
    companyName = 'Client Company / Project Principal',
    amountPaise,
    paymentMethod,
    transactionReference,
    notes,
    allocations = [],
    totalCompanyReceivablesAfterPaise,
    authorizedByName = 'Administrator',
  } = data;

  const amountInWords = numberToIndianWords(amountPaise);
  const totalAllocatedPaise = allocations.reduce((sum, a) => sum + (a.allocatedAmountPaise || 0), 0);
  const unallocatedPaise = Math.max(0, amountPaise - totalAllocatedPaise);

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Company Payment Receipt - ${receiptNumber}</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
        .amount-display {
          background: #F2F7FF;
          border: 1.5px solid #16A36A;
          border-radius: 10px;
          padding: 18px;
          text-align: center;
          margin: 14px 0;
        }
        .amount-num {
          font-size: 26pt;
          font-weight: 800;
          color: #16A36A;
          margin: 2px 0;
          font-variant-numeric: tabular-nums;
        }
        .amount-words {
          font-size: 9pt;
          font-style: italic;
          color: #173B70;
          font-weight: 600;
        }
        .auth-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 32px;
          padding-top: 14px;
          border-top: 1px dashed #E8EDF5;
        }
        .signature-line {
          width: 180px;
          border-top: 1.5px solid #172033;
          text-align: center;
          padding-top: 4px;
          font-size: 8pt;
          color: #7B8496;
        }
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Company Payment Receipt',
        docNumber: receiptNumber,
        dateStr: typeof paymentDate === 'string' ? paymentDate : paymentDate.toISOString(),
      })}

      <!-- Client Details Card -->
      <div class="info-card">
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Payer (Client Company)</span>
            <span class="info-value" style="font-size: 11pt; color: #173B70;">${companyName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Receipt Reference</span>
            <span class="info-value">${receiptNumber}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Payment Date & Time</span>
            <span class="info-value">${formatDateTimeIndian(paymentDate)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Payment Mode</span>
            <span class="info-value" style="text-transform: uppercase;">${paymentMethod.replace('_', ' ')}</span>
          </div>
        </div>
      </div>

      <!-- Prominent Amount Box -->
      <div class="amount-display">
        <div style="font-size: 8pt; font-weight: 700; color: #7B8496; text-transform: uppercase; letter-spacing: 0.5px;">
          Company Payment Received (INR)
        </div>
        <div class="amount-num">${formatRupees(amountPaise)}</div>
        <div class="amount-words">${amountInWords}</div>
      </div>

      <!-- Transaction Details Table -->
      <div class="section-title">Payment Verification Details</div>
      <table class="pdf-table">
        <tbody>
          <tr>
            <td style="width: 30%; font-weight: 600; color: #7B8496;">Transaction ID / Bank Reference</td>
            <td style="font-weight: 700; color: #173B70;">${transactionReference || 'Direct Bank Settlement'}</td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Payment Date</td>
            <td>${formatDateIndian(paymentDate)}</td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Payment Mode</td>
            <td style="text-transform: uppercase; font-weight: 600;">${paymentMethod.replace('_', ' ')}</td>
          </tr>
          ${
            notes
              ? `
            <tr>
              <td style="font-weight: 600; color: #7B8496;">Remarks / Description</td>
              <td>${notes}</td>
            </tr>
          `
              : ''
          }
        </tbody>
      </table>

      <!-- Allocations to Invoices / Statements Table -->
      ${
        allocations.length > 0
          ? `
        <div class="section-title">Invoice & Billing Allocations</div>
        <table class="pdf-table">
          <thead>
            <tr>
              <th style="width: 28%;">Billing Reference</th>
              <th style="width: 32%;">Billing Period</th>
              <th class="text-right" style="width: 20%;">Allocated Amount</th>
              <th class="text-right" style="width: 20%;">Bill Due Remaining</th>
            </tr>
          </thead>
          <tbody>
            ${allocations
              .map(
                (alloc) => `
              <tr>
                <td><strong>${alloc.billingNumber}</strong></td>
                <td>${alloc.periodText}</td>
                <td class="text-right" style="font-weight: 700; color: #16A36A;">${formatRupees(alloc.allocatedAmountPaise)}</td>
                <td class="text-right">${
                  alloc.remainingBillOutstandingPaise !== undefined
                    ? formatRupees(alloc.remainingBillOutstandingPaise)
                    : '—'
                }</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2">Total Allocated</td>
              <td class="text-right">${formatRupees(totalAllocatedPaise)}</td>
              <td class="text-right">—</td>
            </tr>
          </tfoot>
        </table>
      `
          : ''
      }

      ${
        unallocatedPaise > 0
          ? `
        <div class="highlight-banner">
          <div class="highlight-title">Unallocated Balance (Advance on Account)</div>
          <div class="highlight-text">
            <strong>${formatRupees(unallocatedPaise)}</strong> has been credited to the company's ledger account as unallocated funds, available to offset upcoming billing statements.
          </div>
        </div>
      `
          : ''
      }

      ${
        totalCompanyReceivablesAfterPaise !== undefined
          ? `
        <div class="info-card" style="margin-top: 12px; background: #F8FAFD; border: 1.5px solid #2563EB;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 8pt; font-weight: 700; color: #7B8496; text-transform: uppercase;">
                Remaining Total Receivables from Company
              </div>
              <div style="font-size: 8pt; color: #7B8496;">Across all unpaid or partially paid billing periods</div>
            </div>
            <div style="font-size: 14pt; font-weight: 800; color: #173B70;">
              ${formatRupees(totalCompanyReceivablesAfterPaise)}
            </div>
          </div>
        </div>
      `
          : ''
      }

      <!-- Authorised Signoff -->
      <div class="auth-section no-break">
        <div>
          <div style="font-size: 8pt; color: #7B8496; margin-bottom: 2px;">PAYMENT RECEIVED & RECORDED BY:</div>
          <div style="font-size: 10pt; font-weight: 700; color: #173B70;">${authorizedByName}</div>
          <div style="font-size: 7.5pt; color: #7B8496;">Niyojan Workforce Administrator</div>
        </div>
        <div class="signature-line">
          Official Stamp & Signature
        </div>
      </div>

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
