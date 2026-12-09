export type TimerSeverity = 'normal' | 'warning' | 'danger';

export function getTimerSeverity(remaining: number, total: number): TimerSeverity {
  if (total <= 0) return 'normal';
  const pct = (remaining / total) * 100;
  if (pct <= 25) return 'danger';
  if (pct <= 50) return 'warning';
  return 'normal';
}

export function getTimerPercentage(remaining: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, (remaining / total) * 100));
}
