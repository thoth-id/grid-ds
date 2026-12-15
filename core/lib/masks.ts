import type { Translate } from './i18n';
import { brDigits, brFormat, brIsSlot, brPhoneMask, brPhoneStrip, brResolve, isCnpj, isCpf } from './brazil';
import type { BrMask, BrTokens } from './brazil';

export interface MaskDefinition {
  /** `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: BrMask;
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: BrTokens;
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string, t: Translate) => true | string;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
  placeholder?: string;
}

/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export function defineMasks<T extends Record<string, MaskDefinition>>(defs: T): T { return defs; }

function maskPreset(name: string): MaskDefinition | null {
  if (name === 'phone') {
    return {
      mask: brPhoneMask, sanitize: brPhoneStrip, placeholder: '(00) 00000-0000',
      validate: (raw, t) => { const n = brDigits(raw).length; return n === 10 || n === 11 || t('br.phone.invalid'); }
    };
  }
  if (name === 'cpf') {
    return { mask: '000.000.000-00', placeholder: '000.000.000-00', validate: (raw, t) => isCpf(raw) || t('br.cpf.invalid') };
  }
  if (name === 'cnpj') {
    return { mask: '**.***.***/****-00', uppercase: true, placeholder: '00.000.000/0000-00', validate: (raw, t) => isCnpj(raw) || t('br.cnpj.invalid') };
  }
  if (name === 'cep') {
    return { mask: '00000-000', placeholder: '00000-000', validate: (raw, t) => raw.length === 8 || t('br.cep.invalid') };
  }
  return null;
}

// Registered name, then preset name, then a one-off mask string or function.
export function maskDef(mask: BrMask, registry?: Record<string, MaskDefinition> | null): MaskDefinition {
  if (typeof mask === 'function') return { mask };
  if (registry && Object.prototype.hasOwnProperty.call(registry, mask)) return registry[mask];
  return maskPreset(mask) || { mask };
}

// Caret index right after the n-th filled slot.
export function maskCaret(mask: BrMask, raw: string, n: number, tokens?: BrTokens): number {
  if (n <= 0) return 0;
  const m = brResolve(mask, raw);
  let k = 0;
  for (let i = 0; i < m.length; i++) {
    if (brIsSlot(m.charAt(i), tokens) && ++k === n) return i + 1;
  }
  return brFormat(mask, raw, false, tokens).length;
}
