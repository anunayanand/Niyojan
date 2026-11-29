import {
  getGlobalPdfStyles,
  renderPdfHeader,
  renderPdfFooter,
} from '../pdfStyles';
import { formatRupees, formatDateIndian } from '../pdfFormatters';

export interface AttendanceReportData {
  periodStart: string;
  periodEnd: string;
  totalWorkers: number;
  totalPresentUnits: number;
  totalHalfDays: number;
  totalAbsentDays: number;
  totalEffectiveDays: number;
  attendancePercentage: number;
  workerSummary: Array<{
    workerCode: string;
    name: string;
    designation: string;
    presentDays: number;
    halfDays: number;
    absentDays: number;
    effectiveDays: number;
    totalWorkerWagesPaise?: number;
    totalCompanyAmountPaise?: number;
  }>;
}

export function generateAttendanceReportHtml(data: AttendanceReportData): string {
  const {
    periodStart,
    periodEnd,
    totalWorkers,
    totalPresentUnits,
    totalHalfDays,
    totalAbsentDays,
    totalEffectiveDays,
    attendancePercentage,
    workerSummary = [],
  } = data;

  const periodText = `${formatDateIndian(periodStart)} to ${formatDateIndian(periodEnd)}`;
  const totalWagesSum = workerSummary.reduce((sum, w) => sum + (w.totalWorkerWagesPaise || 0), 0);
  const totalCompanyBillingSum = workerSummary.reduce((sum, w) => sum + (w.totalCompanyAmountPaise || 0), 0);

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Attendance Report (${periodText})</title>
      <style>
        ${getGlobalPdfStyles('portrait')}
      </style>
    </head>
    <body>
      ${renderPdfHeader({
        docType: 'Attendance Performance Report',
        docNumber: `ATT-${periodStart.replace(/-/g, '')}-${periodEnd.replace(/-/g, '')}`,
        periodStr: periodText,
      })}

      <!-- 5 Summary KPI Cards -->
      <div class="kpi-row" style="margin-bottom: 12px;">
        <div class="kpi-box navy">
          <div class="kpi-label">Workers</div>
          <div class="kpi-value">${totalWorkers}</div>
        </div>
        <div class="kpi-box success">
          <div class="kpi-label">Present Units</div>
          <div class="kpi-value">${totalPresentUnits}</div>
        </div>
        <div class="kpi-box warning">
          <div class="kpi-label">Half-Days</div>
          <div class="kpi-value">${totalHalfDays}</div>
        </div>
        <div class="kpi-box primary">
          <div class="kpi-label">Total Units</div>
          <div class="kpi-value">${totalEffectiveDays.toFixed(1)}</div>
        </div>
        <div class="kpi-box ${attendancePercentage >= 80 ? 'success' : 'warning'}">
          <div class="kpi-label">Attendance Rate</div>
          <div class="kpi-value">${attendancePercentage.toFixed(1)}%</div>
        </div>
      </div>

      <!-- Attendance Table -->
      <div class="section-title">Individual Worker Attendance Breakdown</div>
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 12%;">Code</th>
            <th style="width: 24%;">Worker Name</th>
            <th style="width: 22%;">Designation</th>
            <th class="text-center" style="width: 10%;">Present</th>
            <th class="text-center" style="width: 10%;">Half-Day</th>
            <th class="text-center" style="width: 10%;">Absent</th>
            <th class="text-right" style="width: 12%;">Effective Units</th>
          </tr>
        </thead>
        <tbody>
          ${workerSummary
            .map(
              (w) => `
            <tr>
              <td><strong>${w.workerCode}</strong></td>
              <td>${w.name}</td>
              <td>${w.designation}</td>
              <td class="text-center"><span style="color: #16A36A; font-weight: 700;">${w.presentDays}</span></td>
              <td class="text-center"><span style="color: #D97706; font-weight: 700;">${w.halfDays}</span></td>
              <td class="text-center"><span style="color: #DC5252; font-weight: 700;">${w.absentDays}</span></td>
              <td class="text-right" style="font-weight: 700; color: #173B70;">${w.effectiveDays.toFixed(1)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">Total (${totalWorkers} Workers)</td>
            <td class="text-center">${totalPresentUnits}</td>
            <td class="text-center">${totalHalfDays}</td>
            <td class="text-center">${totalAbsentDays}</td>
            <td class="text-right">${totalEffectiveDays.toFixed(1)}</td>
          </tr>
        </tfoot>
      </table>

      ${
        totalWagesSum > 0 || totalCompanyBillingSum > 0
          ? `
        <div class="no-break" style="margin-top: 14px;">
          <div class="section-title">Attendance Wage Accrual Summary</div>
          <div class="info-card" style="background: #F8FAFD; border: 1.5px solid #2563EB;">
            <table style="width: 100%; font-size: 9.5pt;">
              <tr>
                <td style="padding: 4px 0;">Total Worker Wages Accrued for Period:</td>
                <td class="text-right" style="font-weight: 700; color: #173B70;">${formatRupees(totalWagesSum)}</td>
              </tr>
              ${
                totalCompanyBillingSum > 0
                  ? `
                <tr>
                  <td style="padding: 4px 0;">Corresponding Company Billable Amount:</td>
                  <td class="text-right" style="font-weight: 700; color: #2563EB;">${formatRupees(totalCompanyBillingSum)}</td>
                </tr>
              `
                  : ''
              }
            </table>
          </div>
        </div>
      `
          : ''
      }

      ${renderPdfFooter(true)}
    </body>
    </html>
  `;
}
