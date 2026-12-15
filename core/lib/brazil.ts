export type BrMask = string | ((raw: string) => string);

export type BrTokens = Record<string, RegExp>;

export const BR_TOKENS: BrTokens = { '0': /[0-9]/, 'A': /[A-Za-z]/, '*': /[0-9A-Za-z]/ };

export function brToken(tokens: BrTokens | undefined, c: string): RegExp | undefined {
  if (tokens && Object.prototype.hasOwnProperty.call(tokens, c)) return tokens[c];
  return BR_TOKENS[c];
}

export function brIsSlot(c: string, tokens?: BrTokens) { return !!brToken(tokens, c); }

function brAccepts(slot: string, ch: string, tokens?: BrTokens): boolean { return !!brToken(tokens, slot)?.test(ch); }

export function brResolve(mask: BrMask, s: string): string { return typeof mask === 'function' ? mask(s) : mask; }

export function brSlots(m: string, tokens?: BrTokens): string[] { return m.split('').filter((c) => brIsSlot(c, tokens)); }

// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
function brCleanWith(m: string, text: string, upper?: boolean, tokens?: BrTokens): string {
  const slots = brSlots(m, tokens);
  let raw = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (raw.length < slots.length && brAccepts(slots[raw.length], ch, tokens)) raw += upper ? ch.toUpperCase() : ch;
  }
  return raw;
}

export function brClean(mask: BrMask, text: string, upper?: boolean, tokens?: BrTokens): string {
  const m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
  const raw = brCleanWith(m, text, upper, tokens);
  const m2 = brResolve(mask, raw);
  return m2 === m ? raw : brCleanWith(m2, text, upper, tokens);
}

// A separator is written only when a character follows it, so "123" stays "123" and not "123.".
export function brFormat(mask: BrMask, text: string, upper?: boolean, tokens?: BrTokens): string {
  const raw = brClean(mask, text, upper, tokens), m = brResolve(mask, raw);
  let out = '', k = 0;
  for (let i = 0; i < m.length && k < raw.length; i++) {
    const c = m.charAt(i);
    if (brIsSlot(c, tokens)) out += raw.charAt(k++); else out += c;
  }
  return out;
}

export function brDigits(s: unknown): string { return String(s == null ? '' : s).replace(/\D/g, ''); }

const BR_CPF_MASK = '000.000.000-00';

export function isCpf(value: unknown): boolean {
  const d = brDigits(value);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  for (let t = 9; t < 11; t++) {
    let s = 0;
    for (let i = 0; i < t; i++) s += +d.charAt(i) * (t + 1 - i);
    if ((s * 10) % 11 % 10 !== +d.charAt(t)) return false;
  }
  return true;
}

export function formatCpf(value: unknown): string { return brFormat(BR_CPF_MASK, String(value == null ? '' : value)); }

const BR_CNPJ_MASK = '**.***.***/****-00';

const BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

const BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function brCnpjDv(chars: string, weights: number[]): number {
  let s = 0;
  for (let i = 0; i < weights.length; i++) s += (chars.charCodeAt(i) - 48) * weights[i];
  const r = s % 11;
  return r < 2 ? 0 : 11 - r;
}

// Digits and letters, so it accepts the numeric CNPJ and the alphanumeric one (letters count as ASCII code - 48).
export function isCnpj(value: unknown): boolean {
  const c = String(value == null ? '' : value).toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
  return brCnpjDv(c, BR_CNPJ_W1) === +c.charAt(12) && brCnpjDv(c, BR_CNPJ_W2) === +c.charAt(13);
}

export function formatCnpj(value: unknown): string { return brFormat(BR_CNPJ_MASK, String(value == null ? '' : value), true); }

const BR_CEP_MASK = '00000-000';

export function formatCep(value: unknown): string { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

export function brPhoneMask(raw: string): string { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
export function brPhoneStrip(text: unknown, paste?: boolean): string {
  const t = String(text == null ? '' : text), d = brDigits(t);
  if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
  return t;
}

export function formatPhone(value: unknown): string { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }
