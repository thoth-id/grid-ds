import { addDays, addMonths, fromISO } from './dates';

export function chartsPoint(x: number | string): number {
  if (typeof x === 'number') return x;
  const s = String(x);
  if (s.length > 10) return new Date(s).getTime();
  const d = fromISO(s), a = s.split('-');
  return d && d.getMonth() === +a[1] - 1 && d.getDate() === +a[2] ? d.getTime() : NaN;
}

export function chartsDateTicks(lo: number, hi: number, max: number, locale?: string): { t: number; label: string }[] {
  const plans: { d?: number; m?: number }[] = [{ d: 1 }, { d: 2 }, { d: 7 }, { d: 14 }, { m: 1 }, { m: 2 }, { m: 3 }, { m: 6 }, { m: 12 }, { m: 24 }, { m: 60 }];
  const start = new Date(lo);
  let out: number[] = [], plan = plans[0];
  if (!isFinite(lo) || !isFinite(hi)) return [];
  for (let i = 0; i < plans.length; i++) {
    plan = plans[i];
    out = [];
    for (let k = 0; ; k++) {
      const t = plan.d ? addDays(start, k * plan.d) : addMonths(start, k * (plan.m ?? 0));
      if (t.getTime() > hi) break;
      out.push(t.getTime());
    }
    if (out.length <= max) break;
  }
  const opts: Intl.DateTimeFormatOptions = plan.d ? { day: 'numeric', month: 'short' } : { month: 'short', year: '2-digit' };
  return out.map((t) => ({ t, label: new Date(t).toLocaleDateString(locale, opts) }));
}

const CHARTS_SERIES: { c: string; d: string | null }[] = [
  { c: 'var(--gds-ink)', d: null },
  { c: 'var(--gds-ink-muted)', d: '5 3' },
  { c: 'var(--gds-ink-subtle)', d: '1.5 3' }
];

export const CHARTS_TONE = { danger: 'var(--gds-danger)', warning: 'var(--gds-warning)', success: 'var(--gds-success)' };

const CHARTS_STEPS = [1, 2, 2.5, 5, 10];

export function chartsStyle(i: number): { c: string; d: string | null } { return CHARTS_SERIES[i % CHARTS_SERIES.length]; }

export function chartsFormat(locale?: string): (v: unknown) => string {
  return (v) => Number(v).toLocaleString(locale);
}

export function chartsTicks(lo: number, hi: number, count: number): { ticks: number[]; lo: number; hi: number } {
  if (hi === lo) { hi = lo + 1; }
  const raw = (hi - lo) / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let step = mag;
  for (let i = 0; i < CHARTS_STEPS.length; i++) {
    step = CHARTS_STEPS[i] * mag;
    if (step >= raw) break;
  }
  const dec = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = a; v <= b + step / 2; v += step) ticks.push(Number(v.toFixed(dec)));
  return { ticks, lo: ticks[0], hi: ticks[ticks.length - 1] };
}

export function chartsKey(e: { key: string; preventDefault(): void }, i: number, n: number): number | null {
  const k = e.key;
  let j: number | null = null;
  if (k === 'ArrowRight' || k === 'ArrowDown') j = Math.min(n - 1, i + 1);
  else if (k === 'ArrowLeft' || k === 'ArrowUp') j = Math.max(0, i - 1);
  else if (k === 'Home') j = 0;
  else if (k === 'End') j = n - 1;
  if (j !== null) e.preventDefault();
  return j;
}
