export function formatINR(amountInRupees: number): string {
  const isNegative = amountInRupees < 0;
  const abs = Math.abs(amountInRupees || 0);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return isNegative ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatINRCompact(amountInRupees: number): string {
  const abs = Math.abs(amountInRupees || 0);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(abs);
  return amountInRupees < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}
