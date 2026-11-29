import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian, formatDateTimeIndian, numberToIndianWords } from '../pdfFormatters';

export interface WorkerPaymentReceiptData {
  receiptNumber: string;
  paymentDate: string | Date;
  worker: {
    workerCode: string;
    name: string;
    designationName?: string;
    phone?: string;
  };
  transaction: {
    amountPaise: number;
    type: 'salary_payment' | 'advance' | 'adjustment' | string;
    paymentMethod: string;
    transactionReference?: string;
    notes?: string;
  };
  balanceContext?: {
    outstandingBeforePaise?: number;
    outstandingAfterPaise?: number;
    advanceBalanceAfterPaise?: number;
  };
  authorizedByName?: string;
}

export function generateWorkerPaymentReceiptHtml(data: WorkerPaymentReceiptData): string {
  const { receiptNumber, paymentDate, worker, transaction, balanceContext, authorizedByName = 'Administrator' } = data;

  const isAdvance = transaction.type === 'advance';
  const categoryLabel = isAdvance ? 'Advance Disbursal' : 'Salary Payment';
  const amountInWords = numberToIndianWords(transaction.amountPaise);

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Payment Receipt - ${receiptNumber}</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
        .receipt-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 8.5pt;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }
        .receipt-badge.salary {
          background-color: #EDF9F3;
          color: #16A36A;
          border: 1px solid #D1F2E2;
        }
        .receipt-badge.advance {
          background-color: #FEF8EC;
          color: #D97706;
          border: 1px solid #FDE68A;
        }
        .amount-display {
          background: #F2F7FF;
          border: 1.5px solid #2563EB;
          border-radius: 10px;
          padding: 16px;
          text-align: center;
          margin: 14px 0;
        }
        .amount-num {
          font-size: 24pt;
          font-weight: 800;
          color: #173B70;
          margin: 2px 0;
          font-variant-numeric: tabular-nums;
        }
        .amount-words {
          font-size: 9pt;
          font-style: italic;
          color: #4F83E9;
          font-weight: 600;
        }
        .auth-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 28px;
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
        docType: 'Worker Payment Receipt',
        docNumber: receiptNumber,
        dateStr: typeof paymentDate === 'string' ? paymentDate : paymentDate.toISOString(),
      })}

      <div style="text-align: right;">
        <span class="receipt-badge ${isAdvance ? 'advance' : 'salary'}">
          ${categoryLabel}
        </span>
      </div>

      <!-- Worker Details Card -->
      <div class="info-card">
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Worker Name</span>
            <span class="info-value">${worker.name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Worker ID / Code</span>
            <span class="info-value">${worker.workerCode}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Trade Designation</span>
            <span class="info-value">${worker.designationName || 'General Worker'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Contact Number</span>
            <span class="info-value">${worker.phone || '—'}</span>
          </div>
        </div>
      </div>

      <!-- Prominent Amount Box -->
      <div class="amount-display">
        <div style="font-size: 8pt; font-weight: 700; color: #7B8496; text-transform: uppercase; letter-spacing: 0.5px;">
          Amount Paid (INR)
        </div>
        <div class="amount-num">${formatRupees(transaction.amountPaise)}</div>
        <div class="amount-words">${amountInWords}</div>
      </div>

      <!-- Transaction Details Table -->
      <div class="section-title">Payment Breakdown & Ledger Details</div>
      <table class="pdf-table">
        <tbody>
          <tr>
            <td style="width: 30%; font-weight: 600; color: #7B8496;">Receipt Number</td>
            <td style="font-weight: 700; color: #173B70;">${receiptNumber}</td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Payment Date & Time</td>
            <td>${formatDateTimeIndian(paymentDate)}</td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Payment Category</td>
            <td><strong>${categoryLabel}</strong></td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Payment Method</td>
            <td style="text-transform: uppercase; font-weight: 600;">${transaction.paymentMethod.replace('_', ' ')}</td>
          </tr>
          <tr>
            <td style="font-weight: 600; color: #7B8496;">Transaction Reference / UTR</td>
            <td>${transaction.transactionReference || 'Cash Settlement — Direct Delivery'}</td>
          </tr>
          ${
            transaction.notes
              ? `
            <tr>
              <td style="font-weight: 600; color: #7B8496;">Remarks / Notes</td>
              <td>${transaction.notes}</td>
            </tr>
          `
              : ''
          }
        </tbody>
      </table>

      <!-- Ledger Balance Section -->
      ${
        balanceContext
          ? `
        <div class="section-title">Wage Balance Statement</div>
        <div class="info-card" style="background: #F8FAFD; border: 1px solid #E8EDF5;">
          <table style="width: 100%; font-size: 9pt;">
            ${
              balanceContext.outstandingBeforePaise !== undefined
                ? `
              <tr>
                <td style="padding: 4px 0; color: #7B8496;">Wages Due Before Payment:</td>
                <td class="text-right" style="font-weight: 600;">${formatRupees(balanceContext.outstandingBeforePaise)}</td>
              </tr>
            `
                : ''
            }
            <tr>
              <td style="padding: 4px 0; color: #7B8496;">Amount Paid in This Transaction:</td>
              <td class="text-right" style="font-weight: 700; color: #16A36A;">- ${formatRupees(transaction.amountPaise)}</td>
            </tr>
            ${
              balanceContext.outstandingAfterPaise !== undefined
                ? `
              <tr style="border-top: 1px solid #E8EDF5; font-size: 10pt;">
                <td style="padding: 6px 0; font-weight: 700; color: #173B70;">Remaining Wages Due to Worker:</td>
                <td class="text-right" style="padding: 6px 0; font-weight: 800; color: ${
                  balanceContext.outstandingAfterPaise > 0 ? '#2563EB' : '#16A36A'
                };">
                  ${formatRupees(balanceContext.outstandingAfterPaise)}
                </td>
              </tr>
            `
                : ''
            }
            ${
              balanceContext.advanceBalanceAfterPaise && balanceContext.advanceBalanceAfterPaise > 0
                ? `
              <tr>
                <td style="padding: 4px 0; color: #D97706; font-size: 8.5pt;">* Excess Advance Balance Available:</td>
                <td class="text-right" style="color: #D97706; font-weight: 700;">
                  ${formatRupees(balanceContext.advanceBalanceAfterPaise)}
                </td>
              </tr>
            `
                : ''
            }
          </table>
        </div>
      `
          : ''
      }

      <!-- Authorised Signoff -->
      <div class="auth-section no-break">
        <div>
          <div style="font-size: 8pt; color: #7B8496; margin-bottom: 2px;">DISBURSED & VERIFIED BY:</div>
          <div style="font-size: 10pt; font-weight: 700; color: #173B70;">${authorizedByName}</div>
          <div style="font-size: 7.5pt; color: #7B8496;">Niyojan Workforce Administrator</div>
        </div>
        <div class="signature-line">
          Worker Acknowledgment
        </div>
      </div>

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
