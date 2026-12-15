import { STR_EN, gridFmt } from '../../core/lib/i18n';
import type { GridStringsInput, Translate } from '../../core/lib/i18n';
import { React } from './react';

interface StringsValue { strings: GridStringsInput | null; locale: string | undefined }

const StringsCtx = React.createContext<StringsValue>({ strings: null, locale: undefined });

// t(key, vars) or t(key, fallback). Order: provider strings, then the fallback, then the English default.
// With vars.n === 1 the key + '.one' string is used when the same dictionary has it.
function useT(): Translate {
  const s: Record<string, string | undefined> | null = React.useContext(StringsCtx).strings;
  const en: Record<string, string | undefined> = STR_EN;
  return function (key, arg) {
    const own = !!s && s[key] != null, src = own && s ? s : en;
    let v = own && s ? s[key] : typeof arg === 'string' ? arg : en[key];
    if (v == null) return key;
    if (!arg || typeof arg !== 'object') return v;
    const one = src[key + '.one'];
    if (arg.n === 1 && one != null) v = one;
    return gridFmt(v, arg);
  };
}

// The locale prop of a component wins, then the provider's locale.
function useLocale(prop?: string): string | undefined {
  return prop || React.useContext(StringsCtx).locale;
}

export { StringsCtx, useLocale, useT };
