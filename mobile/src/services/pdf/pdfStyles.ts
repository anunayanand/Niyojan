/**
 * Niyojan Global PDF Stylesheet & Layout Engine
 * Brand Palette:
 * Primary Navy: #173B70 | Primary Blue: #2563EB | Secondary Blue: #4F83E9
 * Light Blue: #F2F7FF | Border: #E8EDF5 | Main Text: #172033 | Secondary Text: #7B8496
 * Success: #16A36A | Warning: #E99A27 | Danger: #DC5252
 */

export const NIYOJAN_SVG_LOGO = `
<svg width="34" height="34" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="40" height="40" rx="10" fill="#173B70"/>
  <path d="M12 29V11L21 23.5V11H27V29L18 16.5V29H12Z" fill="#FFFFFF"/>
  <circle cx="27" cy="12" r="3" fill="#2563EB"/>
</svg>
`;

export function getGlobalPdfStyles(orientation: 'portrait' | 'landscape' = 'portrait'): string {
  return `
    @page {
      size: A4 ${orientation};
      margin: ${orientation === 'landscape' ? '36pt 40pt' : '44pt 40pt'};
    }
    
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #172033;
      background: #FFFFFF;
      margin: 0;
      padding: 0;
      font-size: 9.5pt;
      line-height: 1.45;
    }

    /* Multi-page break protection */
    table {
      page-break-inside: auto;
      border-collapse: collapse;
      width: 100%;
    }
    
    thead {
      display: table-header-group;
    }
    
    tr {
      page-break-inside: avoid;
      page-break-after: auto;
    }

    .no-break {
      page-break-inside: avoid;
    }

    h1, h2, h3, .section-heading {
      page-break-after: avoid;
    }

    /* Header styling */
    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 12px;
      border-bottom: 2.5px solid #2563EB;
      margin-bottom: 16px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-title {
      font-size: 16pt;
      font-weight: 800;
      color: #173B70;
      letter-spacing: 0.5px;
      line-height: 1.1;
      margin: 0;
    }

    .brand-tagline {
      font-size: 7.5pt;
      color: #7B8496;
      font-weight: 500;
      margin-top: 2px;
      letter-spacing: 0.2px;
    }

    .header-right {
      text-align: right;
    }

    .doc-title {
      font-size: 13pt;
      font-weight: 800;
      color: #173B70;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 3px 0;
    }

    .doc-meta {
      font-size: 8pt;
      color: #7B8496;
      line-height: 1.35;
    }

    .doc-meta strong {
      color: #172033;
    }

    /* Section Headings */
    .section-title {
      font-size: 11pt;
      font-weight: 700;
      color: #173B70;
      margin: 14px 0 8px 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .section-subtitle {
      font-size: 8pt;
      color: #7B8496;
      margin-top: -6px;
      margin-bottom: 8px;
    }

    /* Cards & Information Panels */
    .info-card {
      background: #FFFFFF;
      border: 1px solid #E8EDF5;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 10px 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
    }

    .info-label {
      font-size: 7.5pt;
      font-weight: 600;
      color: #7B8496;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 2px;
    }

    .info-value {
      font-size: 9.5pt;
      font-weight: 600;
      color: #172033;
    }

    /* Summary KPI Grid */
    .kpi-row {
      display: flex;
      gap: 10px;
      margin-bottom: 14px;
    }

    .kpi-box {
      flex: 1;
      background: #FFFFFF;
      border: 1px solid #E8EDF5;
      border-radius: 8px;
      padding: 10px 12px;
      position: relative;
    }

    .kpi-box.primary {
      border-left: 3.5px solid #2563EB;
    }
    .kpi-box.success {
      border-left: 3.5px solid #16A36A;
    }
    .kpi-box.warning {
      border-left: 3.5px solid #E99A27;
    }
    .kpi-box.navy {
      border-left: 3.5px solid #173B70;
    }

    .kpi-label {
      font-size: 7.5pt;
      font-weight: 600;
      color: #7B8496;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .kpi-value {
      font-size: 13pt;
      font-weight: 700;
      color: #172033;
      margin-top: 3px;
      font-variant-numeric: tabular-nums;
    }

    /* Tables */
    .pdf-table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 14px 0;
      font-size: 8.5pt;
    }

    .pdf-table thead th {
      background-color: #173B70;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 7px 9px;
      text-align: left;
      border: 1px solid #173B70;
    }

    .pdf-table thead th.text-right {
      text-align: right;
    }
    .pdf-table thead th.text-center {
      text-align: center;
    }

    .pdf-table tbody td {
      padding: 6.5px 9px;
      border-bottom: 1px solid #E8EDF5;
      color: #172033;
      vertical-align: middle;
    }

    .pdf-table tbody tr:nth-child(even) td {
      background-color: #F8FAFD;
    }

    .pdf-table tbody td.text-right {
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
    .pdf-table tbody td.text-center {
      text-align: center;
    }

    .pdf-table tfoot td {
      background-color: #F2F7FF;
      font-weight: 700;
      font-size: 9pt;
      padding: 8px 9px;
      border-top: 2px solid #173B70;
      border-bottom: 2px solid #173B70;
      color: #173B70;
    }
    .pdf-table tfoot td.text-right {
      text-align: right;
      font-variant-numeric: tabular-nums;
    }

    /* Badges & Status Pills */
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 10px;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .badge-present {
      background-color: #EDF9F3;
      color: #16A36A;
      border: 1px solid #D1F2E2;
    }

    .badge-half {
      background-color: #FEF8EC;
      color: #D97706;
      border: 1px solid #FDE68A;
    }

    .badge-absent {
      background-color: #FDF2F2;
      color: #DC5252;
      border: 1px solid #FCA5A5;
    }

    .badge-paid {
      background-color: #EDF9F3;
      color: #16A36A;
      border: 1px solid #D1F2E2;
    }

    .badge-pending {
      background-color: #FEF8EC;
      color: #D97706;
      border: 1px solid #FDE68A;
    }

    /* Highlight Banner */
    .highlight-banner {
      background: #F2F7FF;
      border-left: 4px solid #2563EB;
      border-radius: 6px;
      padding: 10px 14px;
      margin: 12px 0;
    }

    .highlight-title {
      font-size: 9pt;
      font-weight: 700;
      color: #173B70;
      margin-bottom: 2px;
    }

    .highlight-text {
      font-size: 8.5pt;
      color: #7B8496;
      margin: 0;
    }

    /* Footer styling */
    .doc-footer {
      border-top: 1px solid #E8EDF5;
      padding-top: 10px;
      margin-top: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.5pt;
      color: #7B8496;
    }

    .footer-note {
      font-style: italic;
    }
  `;
}

export interface HeaderProps {
  docType: string;
  docNumber?: string;
  dateStr?: string;
  periodStr?: string;
}

export function renderPdfHeader({
  docType,
  docNumber,
  dateStr = new Date().toISOString(),
  periodStr,
}: HeaderProps): string {
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(dateStr));

  return `
    <div class="doc-header">
      <div class="header-left">
        ${NIYOJAN_SVG_LOGO}
        <div>
          <h1 class="brand-title">NIYOJAN</h1>
          <div class="brand-tagline">Every Worker. Every Day. Every Rupee.</div>
        </div>
      </div>
      <div class="header-right">
        <div class="doc-title">${docType}</div>
        <div class="doc-meta">
          ${docNumber ? `<strong>Doc No:</strong> ${docNumber}<br/>` : ''}
          ${periodStr ? `<strong>Period:</strong> ${periodStr}<br/>` : ''}
          <strong>Date:</strong> ${formattedDate}
        </div>
      </div>
    </div>
  `;
}

export function renderPdfFooter(isFinancial: boolean = true): string {
  const currentTimestamp = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  return `
    <div class="doc-footer">
      <div>
        <strong>NIYOJAN</strong> Workforce & Financial Management
        ${isFinancial ? ' • <span class="footer-note">Confidential System-Generated Document</span>' : ''}
      </div>
      <div>
        Generated on: ${currentTimestamp}
      </div>
    </div>
  `;
}
