/** Deterministic INR/LPA formatting used across cards, tables, and readouts. */

export function formatIndianNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  if (digits.length <= 3) return `${sign}${digits}`;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${lastThree}`;
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return 'Not listed';
  }
  return `₹${formatIndianNumber(Number(amount))}`;
}

export function formatFeesPerYear(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return 'Not listed';
  }
  const value = Number(amount);
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L / yr`;
  return `₹${formatIndianNumber(value)} / yr`;
}

export function formatTuitionLakh(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return 'Not listed';
  }
  return `₹${(Number(amount) / 100000).toFixed(2)}L`;
}

export function formatLpa(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'Not listed';
  const parsed = typeof value === 'string' ? Number.parseFloat(value.replace(/[^0-9.]/g, '')) : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 'Not listed';
  const formatted = Number.isInteger(parsed) ? parsed.toFixed(0) : parsed.toFixed(1).replace(/\.0$/, '');
  return `₹${formatted} LPA`;
}

export function parseRating(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function getMonogram(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word && !['of', 'and', 'the', 'for', 'in'].includes(word.toLowerCase()));
  if (words.length === 0) return 'CL';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
