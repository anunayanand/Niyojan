import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface WorkerSalaryStatementData {
  worker: {
    workerCode: string;
    name: string;
    designationName?: string;
    phone?: string;
    joiningDate?: string | Date;
  };
  statementPeriod?: {
    startDate?: string;
    endDate?: string;
  };
  financials: {
    totalEarnedWagesPaise: number;
    totalSalaryPaidPaise: number;
    totalAdvancesPaise: number;
    totalAdjustmentsPaise?: number;
    totalReceivedPaise: number;
    remainingWagesPaise: number;
    advanceBalancePaise: number;
  };
  attendanceSummary?: {
    totalWorkingDays: number;
    presentDays: number;
    halfDays: number;
    absentDays: number;
    effectiveDays: number;
  };
  attendanceRecords?: Array<{
    date: string;
    status: string;
    attendanceFraction: number;
    companyRateSnapshotPaise: number;
    workerWageSnapshotPaise: number;
    workerWagePaise: number;
  }>;
  transactions?: Array<{
    paymentDate: string;
    type: string;
    paymentMethod: string;
    transactionReference?: string;
    amountPaise: number;
    notes?: string;
  }>;
}

export function generateWorkerSalaryStatementHtml(data: WorkerSalaryStatementData): string {
  const { worker, statementPeriod, financials, attendanceSummary, attendanceRecords = [], transactions = [] } = data;

  const periodText = statementPeriod?.startDate && statementPeriod?.endDate
    ? `${formatDateIndian(statementPeriod.startDate)} to ${formatDateIndian(statementPeriod.endDate)}`
    : 'All Time to Date';

  const docNumber = `STMT-${worker.workerCode}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Worker Salary Statement - ${worker.name}</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Worker Salary Statement',
        docNumber,
        periodStr: periodText,
      })}

      <!-- Worker Information Card -->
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
            <span class="info-label">Mobile Number</span>
            <span class="info-value">${worker.phone || 'Not Provided'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Joining Date</span>
            <span class="info-value">${formatDateIndian(worker.joiningDate)}</span>
          </div>
        </div>
      </div>

      <!-- 4 Financial Summary Cards -->
      <div class="kpi-row">
        <div class="kpi-box navy">
          <div class="kpi-label">Total Wages Earned</div>
          <div class="kpi-value">${formatRupees(financials.totalEarnedWagesPaise)}</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Payments Received</div>
          <div class="kpi-value">${formatRupees(financials.totalSalaryPaidPaise)}</div>
        </div>
        <div class="kpi-box warning">
          <div class="kpi-label">Advances Given</div>
          <div class="kpi-value">${formatRupees(financials.totalAdvancesPaise)}</div>
        </div>
        <div class="kpi-box ${financials.remainingWagesPaise > 0 ? 'primary' : 'success'}">
          <div class="kpi-label">Wages Due to Pay</div>
          <div class="kpi-value">${formatRupees(financials.remainingWagesPaise)}</div>
        </div>
      </div>

      <!-- Attendance Summary Card (If available) -->
      ${
        attendanceSummary
          ? `
        <div class="section-title">Attendance Overview</div>
        <div class="info-card" style="margin-bottom: 14px;">
          <div class="info-grid" style="grid-template-columns: repeat(5, 1fr);">
            <div class="info-item">
              <span class="info-label">Total Days</span>
              <span class="info-value">${attendanceSummary.totalWorkingDays}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Present</span>
              <span class="info-value" style="color: #16A36A;">${attendanceSummary.presentDays}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Half-Day</span>
              <span class="info-value" style="color: #D97706;">${attendanceSummary.halfDays}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Absent</span>
              <span class="info-value" style="color: #DC5252;">${attendanceSummary.absentDays}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Payable Units</span>
              <span class="info-value" style="color: #173B70; font-weight: 700;">${attendanceSummary.effectiveDays} Days</span>
            </div>
          </div>
        </div>
      `
          : ''
      }

      <!-- Detailed Attendance & Daily Earnings Table -->
      ${
        attendanceRecords.length > 0
          ? `
        <div class="section-title">Attendance & Daily Earnings Log</div>
        <table class="pdf-table">
          <thead>
            <tr>
              <th style="width: 20%;">Date</th>
              <th style="width: 20%;">Attendance</th>
              <th class="text-right" style="width: 20%;">Units</th>
              <th class="text-right" style="width: 20%;">Daily Wage Rate</th>
              <th class="text-right" style="width: 20%;">Earned Wage</th>
            </tr>
          </thead>
          <tbody>
            ${attendanceRecords
              .map((att) => {
                const statusBadge =
                  att.status === 'present'
                    ? '<span class="badge badge-present">Present</span>'
                    : att.status === 'half_day'
                    ? '<span class="badge badge-half">Half Day</span>'
                    : '<span class="badge badge-absent">Absent</span>';

                return `
                <tr>
                  <td>${formatDateIndian(att.date)}</td>
                  <td>${statusBadge}</td>
                  <td class="text-right">${att.attendanceFraction.toFixed(1)}</td>
                  <td class="text-right">${formatRupees(att.workerWageSnapshotPaise)}</td>
                  <td class="text-right" style="font-weight: 600;">${formatRupees(att.workerWagePaise)}</td>
                </tr>
              `;
              })
              .join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4">Total Earned Wages</td>
              <td class="text-right">${formatRupees(financials.totalEarnedWagesPaise)}</td>
            </tr>
          </tfoot>
        </table>
      `
          : ''
      }

      <!-- Payment & Transaction History Table -->
      <div class="section-title">Payment & Advance History</div>
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 20%;">Payment Date</th>
            <th style="width: 22%;">Transaction Type</th>
            <th style="width: 18%;">Payment Method</th>
            <th style="width: 22%;">Reference ID</th>
            <th class="text-right" style="width: 18%;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${
            transactions.length > 0
              ? transactions
                  .map((t) => {
                    const typeLabel =
                      t.type === 'salary_payment'
                        ? 'Salary Payment'
                        : t.type === 'advance'
                        ? 'Advance Disbursal'
                        : t.type === 'adjustment'
                        ? 'Adjustment'
                        : 'Reversal';

                    return `
                  <tr>
                    <td>${formatDateIndian(t.paymentDate)}</td>
                    <td><strong>${typeLabel}</strong></td>
                    <td style="text-transform: uppercase;">${t.paymentMethod.replace('_', ' ')}</td>
                    <td>${t.transactionReference || '—'}</td>
                    <td class="text-right" style="font-weight: 600;">${formatRupees(t.amountPaise)}</td>
                  </tr>
                `;
                  })
                  .join('')
              : `
              <tr>
                <td colspan="5" class="text-center" style="color: #7B8496; padding: 14px;">
                  No payment or advance transactions recorded in this period.
                </td>
              </tr>
            `
          }
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4">Total Disbursed (Salaries + Advances)</td>
            <td class="text-right">${formatRupees(financials.totalReceivedPaise)}</td>
          </tr>
        </tfoot>
      </table>

      <!-- Final Balance Summary Card -->
      <div class="no-break" style="margin-top: 14px;">
        <div class="section-title">Final Balance Settlement</div>
        <div class="info-card" style="background: #F8FAFD; border: 1.5px solid #2563EB;">
          <table style="width: 100%; font-size: 9.5pt;">
            <tr>
              <td style="padding: 5px 0;">Total Wages Accrued:</td>
              <td class="text-right" style="font-weight: 600;">${formatRupees(financials.totalEarnedWagesPaise)}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0;">Less: Salary Payments:</td>
              <td class="text-right" style="color: #DC5252;">- ${formatRupees(financials.totalSalaryPaidPaise)}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0;">Less: Advances Given:</td>
              <td class="text-right" style="color: #D97706;">- ${formatRupees(financials.totalAdvancesPaise)}</td>
            </tr>
            ${
              financials.totalAdjustmentsPaise
                ? `
              <tr>
                <td style="padding: 5px 0;">Adjustments:</td>
                <td class="text-right">${formatRupees(financials.totalAdjustmentsPaise)}</td>
              </tr>
            `
                : ''
            }
            <tr style="border-top: 1.5px solid #E8EDF5; font-size: 11pt;">
              <td style="padding: 9px 0; font-weight: 700; color: #173B70;">Net Remaining Wages Due:</td>
              <td class="text-right" style="padding: 9px 0; font-weight: 800; color: ${
                financials.remainingWagesPaise > 0 ? '#2563EB' : '#16A36A'
              }; font-size: 13pt;">
                ${formatRupees(financials.remainingWagesPaise)}
              </td>
            </tr>
            ${
              financials.advanceBalancePaise > 0
                ? `
              <tr>
                <td style="padding: 4px 0; color: #D97706; font-size: 8.5pt;">* Excess Advance Carried Forward:</td>
                <td class="text-right" style="color: #D97706; font-weight: 700; font-size: 9pt;">
                  ${formatRupees(financials.advanceBalancePaise)}
                </td>
              </tr>
            `
                : ''
            }
          </table>
        </div>
      </div>

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
