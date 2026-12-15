export interface Hsv { h: number; s: number; v: number }

export function colorHsv(x: string): Hsv {
  const n = parseInt(x.slice(1), 16);
  const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  let hue = 0;
  if (d) {
    if (mx === r) hue = ((g - b) / d) % 6;
    else if (mx === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: mx ? d / mx : 0, v: mx };
}

export function colorHex(c: Hsv): string {
  function f(n: number): number { const k = (n + c.h / 60) % 6; return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1)); }
  return '#' + [f(5), f(3), f(1)].map((v) => { const s = Math.round(v * 255).toString(16); return s.length < 2 ? '0' + s : s; }).join('');
}

export const COLOR_HEX = /^#[0-9a-f]{6}$/i;

// Lowercase #rrggbb from #rgb or #rrggbb, or the fallback when the text is not a colour.
export function colorNorm(v: unknown, fallback: string): string {
  let s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
  return COLOR_HEX.test(s) ? s : fallback;
}

export const COLOR_PRESETS: string[] = ['#111111', '#5e5e5e', '#c62828', '#9a4a00', '#157030', '#1f5fbf', '#6b3fa0', '#ffffff'];
