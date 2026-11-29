/**
 * Pure formatting utilities for Niyojan PDF Generation System.
 * Free of React Native / Expo dependencies for universal cross-platform execution.
 */

/**
 * Formats integer paise into Indian currency representation with two decimals.
 * Examples: ₹1,500.00 | ₹12,500.00 | ₹1,25,000.00 | ₹12,50,000.00
 */
export function formatRupees(paise: number = 0, showNegative: boolean = true): string {
  const isNegative = paise < 0;
  const absRupees = Math.abs(paise || 0) / 100;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absRupees);

  if (isNegative && showNegative) {
    return `-₹${formatted}`;
  }
  return `₹${formatted}`;
}

/**
 * Formats dates in standard "DD MMM YYYY" format using Asia/Kolkata timezone.
 * Example: 29 Nov 2026
 */
export function formatDateIndian(dateInput?: string | Date | null): string {
  if (!dateInput) return '-';
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return String(dateInput);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return String(dateInput);
  }
}

/**
 * Formats dates with time in Asia/Kolkata timezone.
 * Example: 29 Nov 2026, 04:30 PM
 */
export function formatDateTimeIndian(dateInput?: string | Date | null): string {
  if (!dateInput) return '-';
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return String(dateInput);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return String(dateInput);
  }
}

/**
 * Converts integer paise into Indian formal words (Lakhs, Crores, Thousands, Rupees).
 * Example: 1250000 paise -> "Twelve Thousand Five Hundred Rupees Only"
 */
export function numberToIndianWords(paise: number = 0): string {
  const isNegative = paise < 0;
  const absPaise = Math.abs(paise || 0);
  const rupees = Math.floor(absPaise / 100);
  const remainderPaise = Math.round(absPaise % 100);

  if (rupees === 0 && remainderPaise === 0) return 'Zero Rupees Only';

  const singleDigits = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teenDigits = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tenDigits = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertTwoDigits(n: number): string {
    if (n === 0) return '';
    if (n < 10) return singleDigits[n];
    if (n < 20) return teenDigits[n - 10];
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0 ? tenDigits[tens] : `${tenDigits[tens]} ${singleDigits[ones]}`;
  }

  function convertThreeDigits(n: number): string {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    let res = '';
    if (hundred > 0) {
      res += `${singleDigits[hundred]} Hundred`;
      if (rest > 0) res += ' ';
    }
    if (rest > 0) {
      res += convertTwoDigits(rest);
    }
    return res;
  }

  let crore = Math.floor(rupees / 10000000);
  let rem = rupees % 10000000;
  let lakh = Math.floor(rem / 100000);
  rem = rem % 100000;
  let thousand = Math.floor(rem / 1000);
  let hundred = rem % 1000;

  let words = '';
  if (crore > 0) {
    words += `${convertTwoDigits(crore)} Crore `;
  }
  if (lakh > 0) {
    words += `${convertTwoDigits(lakh)} Lakh `;
  }
  if (thousand > 0) {
    words += `${convertTwoDigits(thousand)} Thousand `;
  }
  if (hundred > 0) {
    words += `${convertThreeDigits(hundred)} `;
  }

  words = words.trim();
  if (!words) words = 'Zero';

  let result = `${isNegative ? 'Minus ' : ''}${words} Rupee${rupees === 1 ? '' : 's'}`;
  if (remainderPaise > 0) {
    result += ` and ${convertTwoDigits(remainderPaise)} Paise`;
  }
  result += ' Only';
  return result;
}
