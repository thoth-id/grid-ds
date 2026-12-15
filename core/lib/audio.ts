import type { Translate } from './i18n';
import { pad } from './utils';

export function audioStops(min: number, max: number, ticks: number[]): number[] {
  const mid = ticks.filter((t) => t > min && t < max).sort((a, b) => b - a);
  return [max].concat(mid, [min]);
}

export function audioToFrac(v: number, s: number[]): number {
  v = audioClamp(v, s[s.length - 1], s[0]);
  let i = 0;
  for (; i < s.length - 2 && v < s[i + 1]; i++);
  return 1 - (i + (s[i] - v) / (s[i] - s[i + 1])) / (s.length - 1);
}

export function audioFromFrac(f: number, s: number[]): number {
  const g = (1 - audioClamp(f, 0, 1)) * (s.length - 1), i = Math.min(Math.floor(g), s.length - 2);
  return s[i] - (g - i) * (s[i] - s[i + 1]);
}

export function audioSendMeter(level: number | number[], v: number, unit: string, min: number): number | number[] {
  const gain = unit === 'percent' ? (v <= 0 ? min : 20 * Math.log(v / 100) / Math.LN10) : v;
  const add = (x: number) => audioClamp(x + gain, min, 0);
  return Array.isArray(level) ? [add(level[0]), add(level[1])] : add(level);
}

export function audioVisible(ref: Element, cb: (visible: boolean) => void): () => void {
  let seen = false;
  function sync() { cb(seen && !document.hidden); }
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; sync(); });
  io.observe(ref);
  document.addEventListener('visibilitychange', sync);
  return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); cb(false); };
}

export function audioBands(bins: ArrayLike<number>, rate: number, n: number, fmin: number, fmax: number, min: number): number[] {
  const N = bins.length, bw = rate / 2 / N, out: number[] = [], ratio = fmax / fmin;
  for (let k = 0; k < n; k++) {
    const lo = fmin * Math.pow(ratio, k / n) / bw, hi = fmin * Math.pow(ratio, (k + 1) / n) / bw;
    let v = -Infinity;
    if (hi - lo < 1) {
      const x = (lo + hi) / 2, i = Math.min(N - 2, Math.max(0, Math.floor(x))), a = bins[i], b = bins[i + 1];
      v = a + (b - a) * Math.min(1, Math.max(0, x - i));
    } else {
      for (let j = Math.max(0, Math.floor(lo)); j <= Math.min(N - 1, Math.floor(hi)); j++) if (bins[j] > v) v = bins[j];
    }
    out.push(isFinite(v) ? v : min);
  }
  return out;
}

export function audioClamp(v: number, lo: number, hi: number): number { return Math.min(hi, Math.max(lo, v)); }

export function audioSnap(v: number, lo: number, hi: number, step: number): number {
  const r = Math.round((v - lo) / step) * step + lo;
  return audioClamp(Math.round(r * 10000) / 10000, lo, hi);
}

export function audioDb(v: number, min: number): string {
  if (v <= min) return '-inf';
  return (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '') + v.toFixed(1)) + ' dB';
}

export function audioKey(e: { key: string }, v: number, lo: number, hi: number, step: number): number | null {
  const k = e.key;
  let n: number;
  if (k === 'ArrowUp' || k === 'ArrowRight') n = v + step;
  else if (k === 'ArrowDown' || k === 'ArrowLeft') n = v - step;
  else if (k === 'PageUp') n = v + step * 10;
  else if (k === 'PageDown') n = v - step * 10;
  else if (k === 'Home') n = lo;
  else if (k === 'End') n = hi;
  else return null;
  return audioClamp(n, lo, hi);
}

export function audioPan(v: number, t: Translate): string { return v === 0 ? t('audio.center') : t(v < 0 ? 'audio.left' : 'audio.right') + Math.abs(v); }

export function audioTime(t: number | null | undefined, ms?: boolean, total?: number | null): string {
  t = Math.max(0, t || 0);
  let m = Math.floor(t / 60), hr = 0;
  const sec = t - m * 60;
  if ((total != null ? total : t) >= 3600) { hr = Math.floor(m / 60); m -= hr * 60; }
  return (hr ? hr + ':' + pad(m) : pad(m)) + ':' + (ms ? pad(Math.floor(sec)) + '.' + String(Math.floor((sec % 1) * 1000 + 1e-6)).padStart(3, '0') : pad(Math.floor(sec + 1e-6)));
}
