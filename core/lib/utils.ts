export function cx(...names: unknown[]): string { return names.filter(Boolean).join(' '); }

export function omit<T extends object, K extends string>(o: T, keys: readonly K[]): Omit<T, K> {
  const skip = new Set<string>(keys);
  const r: Record<string, unknown> = {};
  for (const k in o) { if (!skip.has(k)) r[k] = o[k]; }
  return r as Omit<T, K>;
}

export function pad(n: number): string { return (n < 10 ? '0' : '') + n; }

export function clamp(n: number): number { return Math.max(0, Math.min(1, n)); }

export function norm(s: unknown): string { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
