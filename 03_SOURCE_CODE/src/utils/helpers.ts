// Utility helpers for formatting
export function fmtNumber(n: number): string {
  return n.toLocaleString('id-ID');
}

export function fmtLiter(n: number): string {
  return `${fmtNumber(n)} L`;
}

export function fmtPercent(value: number, total: number): string {
  if (total === 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
}

export function getStockColor(pct: number): string {
  if (pct >= 66) return '#06b6d4'; // cyan - high
  if (pct >= 33) return '#f59e0b'; // amber - medium
  return '#ef4444';               // red - low
}

export function getStockBgClass(pct: number): string {
  if (pct >= 66) return 'bg-cyan-500';
  if (pct >= 33) return 'bg-amber-500';
  return 'bg-red-500';
}

export function getStatusBadge(status: string): { label: string; cls: string } {
  switch (status) {
    case 'berhasil':
      return { label: 'Berhasil', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    case 'parsial':
      return { label: 'Parsial', cls: 'bg-amber-100 text-amber-700 border-amber-200' };
    case 'tidak_terpenuhi':
      return { label: 'Tidak Terpenuhi', cls: 'bg-red-100 text-red-700 border-red-200' };
    default:
      return { label: 'Tertunda', cls: 'bg-amber-100 text-amber-700 border-amber-200' };
  }
}

export function getStrategyLabel(strategy?: string): string {
  switch (strategy) {
    case 'first_fit':
      return 'First-Fit';
    case 'best_fit':
      return 'Best-Fit';
    default:
      return 'Worst-Fit';
  }
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}
