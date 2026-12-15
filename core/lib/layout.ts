export function mobileSnapPx(s: string | number, H: number, auto: number): number {
  const px = s === 'auto' ? auto : typeof s === 'number' ? s : /%$/.test(s) ? H * parseFloat(s) / 100 : parseFloat(s);
  return Math.max(0, Math.min(H, px));
}

export interface PanelLimits { min: number; max: number }

export function resizableInit(panels: { props: { defaultSize?: number | null } }[], given?: (number | null | undefined)[] | null): number[] {
  let free = 0, fixed = 0;
  const sizes = panels.map((c, i) => {
    const v = given && given[i] != null ? given[i] : c.props.defaultSize;
    if (v == null) free++; else fixed += v;
    return v == null ? null : v;
  });
  const each = free ? Math.max(0, 100 - fixed) / free : 0;
  const filled = sizes.map((v) => v == null ? each : v);
  const sum = filled.reduce((a, b) => a + b, 0) || 1;
  return filled.map((v) => v * 100 / sum);
}

export function resizableRange(base: number[], lims: PanelLimits[], i: number): { lo: number; hi: number } {
  const sum = base[i] + base[i + 1];
  const lo = Math.max(lims[i].min, sum - lims[i + 1].max), hi = Math.min(lims[i].max, sum - lims[i + 1].min);
  return hi < lo ? { lo: base[i], hi: base[i] } : { lo, hi };
}

export function resizableSplit(base: number[], lims: PanelLimits[], i: number, want: number): number[] {
  const r = resizableRange(base, lims, i), sum = base[i] + base[i + 1];
  const a = Math.max(r.lo, Math.min(r.hi, want)), next = base.slice();
  next[i] = a;
  next[i + 1] = sum - a;
  return next;
}
