export interface DownloadConfig {
  apkUrl: string | null;
  appVersion: string;
  releaseDate: string;
  fileSize: string;
  minAndroidVersion: string;
  releaseNotes: string[];
}

/**
 * Centralized APK download configuration.
 * Update `apkUrl` to point directly to your hosted APK (or set to null for "Coming Soon" state).
 */
export const DOWNLOAD_CONFIG: DownloadConfig = {
  apkUrl: 'https://niyojan-eig0.onrender.com/download',
  appVersion: '1.0.0',
  releaseDate: '2026-12-05',
  fileSize: 'Android APK',
  minAndroidVersion: 'Android 8.0 (API 26)+',
  releaseNotes: [
    'Worker directory with custom daily rates and designation management',
    'Calendar-based attendance tracking (Present, Half-day, Absent) with offline SQLite sync',
    'Wage calculations, partial salary payments, and worker advance ledgers',
    'Company billing periods, installment receipts, and commission deductions',
    'Expense tracking, Notes & Reminders, and PDF / 10-sheet Excel export',
    '4-digit local security PIN and optional biometric unlock',
  ],
};
